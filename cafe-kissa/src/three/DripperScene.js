import * as THREE from 'three';

function createSoftParticleTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(
    size / 2,
    size / 2,
    2,
    size / 2,
    size / 2,
    size / 2
  );
  gradient.addColorStop(0, 'rgba(255, 252, 245, 0.85)');
  gradient.addColorStop(0.45, 'rgba(242, 239, 233, 0.35)');
  gradient.addColorStop(1, 'rgba(242, 239, 233, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function createStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#E8E3D9');

  const topPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.MeshBasicMaterial({ color: '#FFFDF8', side: THREE.DoubleSide })
  );
  topPanel.position.set(0, 5, 0);
  topPanel.rotation.x = Math.PI / 2;
  envScene.add(topPanel);

  const matchaPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 6),
    new THREE.MeshBasicMaterial({ color: '#8FA894', side: THREE.DoubleSide })
  );
  matchaPanel.position.set(-5, 1.5, 2);
  matchaPanel.lookAt(0, 0, 0);
  envScene.add(matchaPanel);

  const amberPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 6),
    new THREE.MeshBasicMaterial({ color: '#D69265', side: THREE.DoubleSide })
  );
  amberPanel.position.set(5, 0.5, -2);
  amberPanel.lookAt(0, 0, 0);
  envScene.add(amberPanel);

  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return envRT;
}

function createCoffeeBeanGeometry() {
  const geo = new THREE.SphereGeometry(0.11, 18, 14);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    // Elongate along Y and flatten bottom face
    y *= 1.38;
    z *= 0.72;
    if (z < 0) z *= 0.55;
    // Carve S-shaped center crease on front face
    if (z > 0.01) {
      const wave = Math.sin(y * 14) * 0.015;
      const distToCrease = Math.abs(x - wave);
      if (distToCrease < 0.025) {
        z -= (0.025 - distToCrease) * 1.15;
      }
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

export class DripperScene {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.reducedMotion = Boolean(options.reducedMotion);
    this.disposed = false;
    this.rafId = null;
    this.pointer = new THREE.Vector2(0, 0);
    this.smoothPointer = new THREE.Vector2(0, 0);

    // Drag-to-orbit inertia state
    this.drag = {
      active: false,
      lastX: 0,
      lastY: 0,
      offsetY: 0,
      offsetX: 0,
      velY: 0,
      velX: 0,
    };

    this.state = {
      explode: 0,
      temp: 92,
      grind: 620,
      ratio: 15,
      targetLiquidColor: new THREE.Color('#5A2E14'),
      currentLiquidColor: new THREE.Color('#5A2E14'),
      beanOrbitSpeed: 0.28,
    };

    this.init();
  }

  init() {
    const width = this.canvas.clientWidth || 520;
    const height = this.canvas.clientHeight || 520;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.scene = new THREE.Scene();
    this.envRT = createStudioEnvironment(this.renderer);
    this.scene.environment = this.envRT.texture;

    this.camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    this.camera.position.set(0, 0.35, 7.1);
    this.camera.lookAt(0, -0.05, 0);

    // Lighting rig tuned for ceramic flutes, copper collar & glass carafe
    const ambient = new THREE.AmbientLight('#F7F3EA', 1.25);
    this.scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#FFF7EC', 2.4);
    keyLight.position.set(3.5, 5.2, 4.2);
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#4D6B53', 1.15);
    rimLight.position.set(-4.2, 2.0, -2.5);
    this.scene.add(rimLight);

    const warmBounce = new THREE.PointLight('#D98348', 1.3, 12);
    warmBounce.position.set(2.4, -1.6, 2.8);
    this.scene.add(warmBounce);

    this.rootGroup = new THREE.Group();
    this.scene.add(this.rootGroup);

    this.buildVessel();
    this.buildBeans();
    this.buildSteam();

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    if (this.canvas.parentElement) {
      this.resizeObserver.observe(this.canvas.parentElement);
    }

    this.clock = new THREE.Clock();
    this.animate();
  }

  buildVessel() {
    // 1. Ceramic Fluted Dripper Cone + Base Collar
    this.dripperGroup = new THREE.Group();
    this.dripperBaseY = 0.62;
    this.dripperGroup.position.y = this.dripperBaseY;

    const ceramicMat = new THREE.MeshPhysicalMaterial({
      color: '#E4DDD0',
      roughness: 0.42,
      metalness: 0.04,
      clearcoat: 0.32,
      clearcoatRoughness: 0.3,
      side: THREE.DoubleSide,
    });

    const conePoints = [
      new THREE.Vector2(0.18, -0.45),
      new THREE.Vector2(0.24, -0.35),
      new THREE.Vector2(0.56, 0.12),
      new THREE.Vector2(0.88, 0.66),
      new THREE.Vector2(0.92, 0.72),
      new THREE.Vector2(0.86, 0.74),
      new THREE.Vector2(0.52, 0.14),
      new THREE.Vector2(0.19, -0.35),
    ];
    const coneGeo = new THREE.LatheGeometry(conePoints, 64);
    const coneMesh = new THREE.Mesh(coneGeo, ceramicMat);
    this.dripperGroup.add(coneMesh);

    // Saucer base flange of ceramic dripper
    const saucerGeo = new THREE.CylinderGeometry(0.68, 0.72, 0.055, 48);
    const saucerMesh = new THREE.Mesh(saucerGeo, ceramicMat);
    saucerMesh.position.y = -0.39;
    this.dripperGroup.add(saucerMesh);

    // 20 spiral ceramic flutes around outer/inner wall
    const fluteMat = new THREE.MeshPhysicalMaterial({
      color: '#CFC5B1',
      roughness: 0.36,
      clearcoat: 0.35,
    });
    const fluteGeo = new THREE.CapsuleGeometry(0.016, 1.06, 4, 8);
    const fluteCount = 20;
    for (let i = 0; i < fluteCount; i += 1) {
      const angle = (i / fluteCount) * Math.PI * 2;
      const flute = new THREE.Mesh(fluteGeo, fluteMat);
      const midR = 0.54;
      flute.position.set(Math.cos(angle) * midR, 0.14, Math.sin(angle) * midR);
      flute.lookAt(0, 0.14, 0);
      flute.rotateX(-0.56);
      flute.rotateZ(0.26);
      this.dripperGroup.add(flute);
    }

    // Coffee / Matcha grounds bed inside cone
    this.bedMat = new THREE.MeshStandardMaterial({
      color: '#3B2214',
      roughness: 0.88,
      metalness: 0.02,
    });
    const bedGeo = new THREE.ConeGeometry(0.56, 0.34, 36);
    bedGeo.rotateX(Math.PI);
    const bedMesh = new THREE.Mesh(bedGeo, this.bedMat);
    bedMesh.position.y = 0.24;
    this.dripperGroup.add(bedMesh);

    this.rootGroup.add(this.dripperGroup);

    // 2. Machined Copper Ring Collar
    this.collarGroup = new THREE.Group();
    this.collarBaseY = 0.16;
    this.collarGroup.position.y = this.collarBaseY;

    const copperMat = new THREE.MeshStandardMaterial({
      color: '#B56738',
      metalness: 0.88,
      roughness: 0.24,
    });
    const ringGeo = new THREE.TorusGeometry(0.56, 0.045, 18, 56);
    ringGeo.rotateX(Math.PI / 2);
    const ringMesh = new THREE.Mesh(ringGeo, copperMat);
    this.collarGroup.add(ringMesh);
    this.rootGroup.add(this.collarGroup);

    // 3. Borosilicate Glass Server Carafe
    this.carafeGroup = new THREE.Group();
    this.carafeBaseY = -0.68;
    this.carafeGroup.position.y = this.carafeBaseY;

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#FFFFFF',
      opacity: 0.25,
      transparent: true,
      roughness: 0.08,
      metalness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const carafePoints = [
      new THREE.Vector2(0.01, -0.58),
      new THREE.Vector2(0.76, -0.58),
      new THREE.Vector2(0.84, -0.36),
      new THREE.Vector2(0.74, 0.06),
      new THREE.Vector2(0.51, 0.48),
      new THREE.Vector2(0.53, 0.74),
      new THREE.Vector2(0.58, 0.82),
    ];
    const carafeGeo = new THREE.LatheGeometry(carafePoints, 56);
    const carafeMesh = new THREE.Mesh(carafeGeo, glassMat);
    this.carafeGroup.add(carafeMesh);

    // Glass handle
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.52, 0.56, 0),
      new THREE.Vector3(0.95, 0.48, 0),
      new THREE.Vector3(1.02, 0.04, 0),
      new THREE.Vector3(0.78, -0.36, 0),
    ]);
    const handleGeo = new THREE.TubeGeometry(handleCurve, 28, 0.042, 12, false);
    const handleMesh = new THREE.Mesh(handleGeo, glassMat);
    this.carafeGroup.add(handleMesh);

    // Dynamic liquid pool inside carafe
    this.liquidMat = new THREE.MeshPhysicalMaterial({
      color: this.state.currentLiquidColor,
      roughness: 0.16,
      metalness: 0.04,
      clearcoat: 0.9,
      transparent: true,
      opacity: 0.92,
    });

    const liquidPoints = [
      new THREE.Vector2(0.01, -0.55),
      new THREE.Vector2(0.71, -0.55),
      new THREE.Vector2(0.77, -0.34),
      new THREE.Vector2(0.69, -0.05),
      new THREE.Vector2(0.01, -0.05),
    ];
    const liquidGeo = new THREE.LatheGeometry(liquidPoints, 48);
    this.liquidMesh = new THREE.Mesh(liquidGeo, this.liquidMat);
    this.carafeGroup.add(this.liquidMesh);

    // Thin center extraction stream
    const streamGeo = new THREE.CylinderGeometry(0.018, 0.012, 0.84, 12);
    this.streamMesh = new THREE.Mesh(streamGeo, this.liquidMat);
    this.streamMesh.position.y = 0.36;
    this.carafeGroup.add(this.streamMesh);

    // Falling extraction droplets + surface ripple rings
    this.droplets = [];
    const dropletGeo = new THREE.SphereGeometry(0.026, 12, 10);
    dropletGeo.scale(0.85, 1.35, 0.85);
    for (let i = 0; i < 6; i += 1) {
      const drop = new THREE.Mesh(dropletGeo, this.liquidMat);
      drop.position.set(0, 0.72 - i * 0.14, 0);
      this.carafeGroup.add(drop);
      this.droplets.push({ mesh: drop, phase: i / 6 });
    }

    this.ripples = [];
    const rippleGeo = new THREE.RingGeometry(0.06, 0.085, 32);
    rippleGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 2; i += 1) {
      const rippleMat = new THREE.MeshBasicMaterial({
        color: '#FAF8F4',
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(rippleGeo, rippleMat);
      ring.position.y = -0.04;
      this.carafeGroup.add(ring);
      this.ripples.push({ mesh: ring, mat: rippleMat, phase: i * 0.5 });
    }

    this.rootGroup.add(this.carafeGroup);
  }

  buildBeans() {
    const beanGeo = createCoffeeBeanGeometry();
    const beanMat = new THREE.MeshStandardMaterial({
      color: '#3A2112',
      roughness: 0.58,
      metalness: 0.06,
    });

    this.beanCount = 24;
    this.beanInstanced = new THREE.InstancedMesh(beanGeo, beanMat, this.beanCount);
    this.beanMeta = [];

    for (let i = 0; i < this.beanCount; i += 1) {
      const angle = (i / this.beanCount) * Math.PI * 2;
      const radius = 1.45 + (i % 4) * 0.24;
      const yOffset = ((i % 6) - 2.5) * 0.36;
      const speed = 0.75 + (i % 5) * 0.14;
      const scale = 0.68 + (i % 3) * 0.18;
      this.beanMeta.push({
        angle,
        radius,
        yOffset,
        speed,
        scale,
        tumbleX: (i % 7) * 0.4,
        tumbleY: (i % 5) * 0.6,
      });
    }

    this.rootGroup.add(this.beanInstanced);
    this.dummy = new THREE.Object3D();
  }

  buildSteam() {
    const count = 42;
    const positions = new Float32Array(count * 3);
    this.steamMeta = [];

    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const r = Math.random() * 0.38;
      const y = Math.random() * 1.4;
      positions[i * 3] = Math.cos(angle) * r;
      positions[i * 3 + 1] = y + 0.95;
      positions[i * 3 + 2] = Math.sin(angle) * r;
      this.steamMeta.push({
        angle,
        r,
        y,
        speed: 0.25 + Math.random() * 0.35,
      });
    }

    const steamGeo = new THREE.BufferGeometry();
    steamGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    this.steamMat = new THREE.PointsMaterial({
      size: 0.26,
      map: createSoftParticleTexture(),
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      blending: THREE.NormalBlending,
      color: '#FAF7F0',
    });

    this.steamPoints = new THREE.Points(steamGeo, this.steamMat);
    this.dripperGroup.add(this.steamPoints);
  }

  setPointer(nx, ny) {
    this.pointer.set(nx, ny);
  }

  startDrag(clientX, clientY) {
    this.drag.active = true;
    this.drag.lastX = clientX;
    this.drag.lastY = clientY;
    this.drag.velY = 0;
    this.drag.velX = 0;
  }

  moveDrag(clientX, clientY) {
    if (!this.drag.active) return;
    const dx = clientX - this.drag.lastX;
    const dy = clientY - this.drag.lastY;
    this.drag.lastX = clientX;
    this.drag.lastY = clientY;
    this.drag.velY = dx * 0.0085;
    this.drag.velX = dy * 0.005;
    this.drag.offsetY += this.drag.velY;
    this.drag.offsetX = THREE.MathUtils.clamp(this.drag.offsetX + this.drag.velX, -0.45, 0.55);
  }

  endDrag() {
    this.drag.active = false;
  }

  resetOrbit() {
    this.drag.offsetX = 0;
    this.drag.offsetY = 0;
    this.drag.velX = 0;
    this.drag.velY = 0;
  }

  setParams({ liquidColor, bedColor, explode, temp, grind, ratio } = {}) {
    if (liquidColor) {
      this.state.targetLiquidColor.set(liquidColor);
    }
    if (bedColor && this.bedMat) {
      this.bedMat.color.set(bedColor);
    }
    if (typeof explode === 'number') {
      this.state.explode = THREE.MathUtils.clamp(explode, 0, 1);
    }
    if (typeof temp === 'number') {
      this.state.temp = temp;
    }
    if (typeof grind === 'number') {
      this.state.grind = grind;
      // Finer grind = tighter slower drip; coarser = faster bean constellation orbit
      this.state.beanOrbitSpeed = THREE.MathUtils.mapLinear(grind, 300, 950, 0.18, 0.52);
    }
    if (typeof ratio === 'number') {
      this.state.ratio = ratio;
    }
  }

  handleResize() {
    if (this.disposed || !this.canvas.parentElement) return;
    const width = this.canvas.parentElement.clientWidth || 400;
    const height = this.canvas.parentElement.clientHeight || 400;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  animate() {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(() => this.animate());

    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    // Smooth pointer inertia
    this.smoothPointer.lerp(this.pointer, this.reducedMotion ? 1 : 0.07);

    // Smooth liquid hue transition
    this.state.currentLiquidColor.lerp(this.state.targetLiquidColor, 0.08);
    this.liquidMat.color.copy(this.state.currentLiquidColor);

    // Scroll-driven exploded-layer separation
    const ex = this.state.explode;
    this.dripperGroup.position.y = THREE.MathUtils.lerp(
      this.dripperGroup.position.y,
      this.dripperBaseY + ex * 0.38,
      0.1
    );
    this.collarGroup.position.y = THREE.MathUtils.lerp(
      this.collarGroup.position.y,
      this.collarBaseY + ex * 0.1,
      0.1
    );
    this.carafeGroup.position.y = THREE.MathUtils.lerp(
      this.carafeGroup.position.y,
      this.carafeBaseY - ex * 0.24,
      0.1
    );

    // Liquid height subtly scales with brew ratio
    const fillRatio = THREE.MathUtils.clamp((this.state.ratio - 10) / 10, 0.45, 1.15);
    this.liquidMesh.scale.y = THREE.MathUtils.lerp(this.liquidMesh.scale.y, fillRatio, 0.08);
    this.liquidMesh.position.y = (fillRatio - 1) * 0.25;

    // Stream thickness & visibility reacts to explode and grind
    const streamOpacity = ex > 0.65 ? 0.15 : 0.85;
    this.streamMesh.scale.x = THREE.MathUtils.mapLinear(this.state.grind, 300, 950, 0.7, 1.35);
    this.streamMesh.scale.z = this.streamMesh.scale.x;
    this.streamMesh.visible = streamOpacity > 0.2;

    // Falling extraction droplets + surface ripple rings
    const liquidTopY = (fillRatio - 1) * 0.25 - 0.04;
    const dropSpeed = THREE.MathUtils.mapLinear(this.state.grind, 300, 950, 0.55, 1.25);
    if (this.droplets) {
      this.droplets.forEach((d) => {
        if (!this.reducedMotion) {
          d.phase = (d.phase + delta * dropSpeed) % 1;
        }
        d.mesh.position.y = THREE.MathUtils.lerp(0.78, liquidTopY, d.phase);
        const s = 0.7 + Math.sin(d.phase * Math.PI) * 0.45;
        d.mesh.scale.setScalar(s);
        d.mesh.visible = this.streamMesh.visible;
      });
    }
    if (this.ripples) {
      this.ripples.forEach((r) => {
        if (!this.reducedMotion) {
          r.phase = (r.phase + delta * (0.65 * dropSpeed)) % 1;
        }
        r.mesh.position.y = liquidTopY + 0.015;
        const scale = 0.6 + r.phase * 4.8;
        r.mesh.scale.set(scale, 1, scale);
        r.mat.opacity = (1 - r.phase) * 0.42;
        r.mesh.visible = this.streamMesh.visible && !this.reducedMotion;
      });
    }

    // Drag momentum decay + pointer parallax + gentle idle spin
    if (!this.drag.active) {
      this.drag.offsetY += this.drag.velY;
      this.drag.offsetX = THREE.MathUtils.clamp(this.drag.offsetX + this.drag.velX, -0.45, 0.55);
      this.drag.velY *= 0.92;
      this.drag.velX *= 0.92;
    }

    const targetRotY =
      (this.reducedMotion ? 0 : elapsed * 0.2) +
      this.smoothPointer.x * 0.36 +
      this.drag.offsetY;
    const targetRotX = 0.08 + this.smoothPointer.y * 0.2 + this.drag.offsetX;
    this.rootGroup.rotation.y = THREE.MathUtils.lerp(this.rootGroup.rotation.y, targetRotY, 0.12);
    this.rootGroup.rotation.x = THREE.MathUtils.lerp(this.rootGroup.rotation.x, targetRotX, 0.12);

    // Orbiting roasted bean constellation
    const orbitMult = this.reducedMotion ? 0 : this.state.beanOrbitSpeed;
    for (let i = 0; i < this.beanCount; i += 1) {
      const m = this.beanMeta[i];
      const a = m.angle + elapsed * orbitMult * m.speed;
      const r = m.radius + ex * 0.65;
      const floatY = this.reducedMotion ? 0 : Math.sin(elapsed * 1.4 + i) * 0.08;
      this.dummy.position.set(
        Math.cos(a) * r,
        m.yOffset + floatY,
        Math.sin(a) * r
      );
      this.dummy.rotation.set(
        m.tumbleX + elapsed * (this.reducedMotion ? 0 : 0.45),
        m.tumbleY + a,
        0.35
      );
      this.dummy.scale.setScalar(m.scale);
      this.dummy.updateMatrix();
      this.beanInstanced.setMatrixAt(i, this.dummy.matrix);
    }
    this.beanInstanced.instanceMatrix.needsUpdate = true;

    // Steam particles driven by water temp
    const tempFactor = THREE.MathUtils.clamp((this.state.temp - 72) / 24, 0.25, 1.35);
    this.steamMat.opacity = this.reducedMotion ? 0.15 : 0.14 + tempFactor * 0.34;
    const steamPos = this.steamPoints.geometry.attributes.position;
    for (let i = 0; i < this.steamMeta.length; i += 1) {
      const s = this.steamMeta[i];
      if (!this.reducedMotion) {
        s.y += delta * s.speed * tempFactor;
        if (s.y > 1.45) s.y = 0;
      }
      const sway = this.reducedMotion ? 0 : Math.sin(elapsed * 1.8 + i) * 0.06;
      steamPos.setXYZ(
        i,
        Math.cos(s.angle) * s.r + sway,
        s.y + 0.72,
        Math.sin(s.angle) * s.r
      );
    }
    steamPos.needsUpdate = true;

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this.resizeObserver) this.resizeObserver.disconnect();
    this.scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
    if (this.envRT) this.envRT.dispose();
    this.renderer.dispose();
  }
}
