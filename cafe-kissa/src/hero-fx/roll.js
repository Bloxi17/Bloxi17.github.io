// 3D Washi scroll bend (adapted from charles-hero-effects/kit/roll.js with clean React dispose)
const VERT = `#version 300 es
in vec2 a;
uniform vec2 u_size;
uniform float u_zone, u_theta, u_persp, u_swap;
out vec2 v_uv;
out float v_turn;
void main() {
  float L = u_size.x, s = a.x * L;
  float X = s, Z = 0., turn = 0.;
  if (u_theta > 0.0001) {
    float R = u_zone / u_theta;
    float c0 = u_zone, c1 = L - u_zone;
    if (s < c0) { float ang = (c0 - s) / R; X = c0 - R * sin(ang); Z = -R * (1. - cos(ang)); turn = ang; }
    else if (s > c1) { float ang = (s - c1) / R; X = c1 + R * sin(ang); Z = -R * (1. - cos(ang)); turn = ang; }
  }
  float k = u_persp / (u_persp - Z);
  vec2 P = vec2((X - L * .5) * k + L * .5, (a.y * u_size.y - u_size.y * .5) * k + u_size.y * .5);
  vec2 n = P / u_size;
  vec2 xy = u_swap > .5 ? vec2(n.y, n.x) : n;
  gl_Position = vec4(xy.x * 2. - 1., 1. - xy.y * 2., clamp(-Z / 4000., 0., 1.), 1.);
  v_uv = u_swap > .5 ? vec2(a.y, a.x) : a;
  v_turn = turn;
}`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D u_tex;
uniform vec3 u_behind;
uniform float u_fade;
in vec2 v_uv;
in float v_turn;
out vec4 o;
void main() {
  vec4 c = texture(u_tex, v_uv);
  float lit = cos(min(v_turn, 1.5707));
  vec3 rgb = mix(c.rgb * (0.55 + 0.45 * lit), u_behind, u_fade * (1. - lit));
  o = vec4(rgb * c.a, c.a);
}`;

function loadImage(src) {
  if (src instanceof HTMLImageElement || src instanceof HTMLCanvasElement) return Promise.resolve(src);
  const im = new Image();
  im.src = src;
  return im.decode().then(() => im);
}

const hexToVec3 = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

export async function rollLayer(
  el,
  { source, ends = 'x', zone = 0.2, angle = 80, perspective = 0.9, fade = 0.55, behind = '#120e0b' } = {}
) {
  const src = await loadImage(source);
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none';
  el.append(canvas);

  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: true });
  if (!gl) {
    canvas.remove();
    return { set() {}, dispose() {} };
  }

  const compile = (type, s) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, s);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader) || 'Shader error');
    }
    return shader;
  };

  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const N = 240;
  const verts = [];
  for (let i = 0; i < N; i += 1) {
    const a = i / N;
    const b = (i + 1) / N;
    verts.push(a, 0, b, 0, a, 1, a, 1, b, 0, b, 1);
  }
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const tex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const U = (n) => gl.getUniformLocation(prog, n);
  const st = { p: 0, zone, angle, perspective, fade, behind };
  let disposed = false;

  const resize = () => {
    if (disposed) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(el.clientWidth * dpr));
    canvas.height = Math.max(1, Math.round(el.clientHeight * dpr));
  };

  const draw = () => {
    if (disposed) return;
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (!w || !h) return;
    const swap = ends === 'y';
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    const L = swap ? h : w;
    gl.uniform2f(U('u_size'), L, swap ? w : h);
    gl.uniform1f(U('u_zone'), Math.min(st.zone < 1 ? st.zone * L : st.zone, L / 2));
    gl.uniform1f(U('u_theta'), (st.p * st.angle * Math.PI) / 180);
    gl.uniform1f(U('u_persp'), st.perspective < 10 ? st.perspective * L : st.perspective);
    gl.uniform1f(U('u_swap'), swap ? 1 : 0);
    gl.uniform1i(U('u_tex'), 0);
    gl.uniform3f(U('u_behind'), ...hexToVec3(st.behind));
    gl.uniform1f(U('u_fade'), st.fade);
    gl.drawArrays(gl.TRIANGLES, 0, N * 6);
  };

  resize();
  draw();

  const ro = new ResizeObserver(() => {
    requestAnimationFrame(() => {
      resize();
      draw();
    });
  });
  ro.observe(el);

  return {
    canvas,
    set(p) {
      st.p = p;
      draw();
    },
    dispose() {
      disposed = true;
      ro.disconnect();
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      canvas.remove();
    },
  };
}
