import { useEffect, useRef, useState } from 'react';

const IDLE_DELAY_MS = 500;
const SHOOT_MS = 95;
const HOLD_MS = 820;
const FADE_MS = 340;
const SWING_RADIUS = 13;

function shortestAngleDiff(fromDeg, toDeg) {
  let diff = ((toDeg - fromDeg + 180) % 360) - 180;
  if (diff < -180) diff += 360;
  return diff;
}

function drawWebSplash(ctx, cx, cy, radius, alpha) {
  if (alpha <= 0.01) return;
  const spokes = 8;
  const rings = [0.35, 0.66, 1];

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.shadowColor = 'rgba(61, 28, 2, 0.38)';
  ctx.shadowBlur = 2;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.lineWidth = 1.05;
  ctx.lineCap = 'round';

  // Radial anchor spokes
  for (let i = 0; i < spokes; i += 1) {
    const angle = (i * Math.PI * 2) / spokes + 0.2;
    const len = radius * (i % 2 === 0 ? 1 : 0.88);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * len, cy + Math.sin(angle) * len);
    ctx.stroke();
  }

  // Concentric scalloped silk rings
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 0.85;
  for (const rFactor of rings) {
    const r = radius * rFactor;
    ctx.beginPath();
    for (let i = 0; i <= spokes; i += 1) {
      const a0 = (i * Math.PI * 2) / spokes + 0.2;
      const a1 = ((i + 1) * Math.PI * 2) / spokes + 0.2;
      const x0 = cx + Math.cos(a0) * r * (i % 2 === 0 ? 1 : 0.88);
      const y0 = cy + Math.sin(a0) * r * (i % 2 === 0 ? 1 : 0.88);
      const x1 = cx + Math.cos(a1) * r * ((i + 1) % 2 === 0 ? 1 : 0.88);
      const y1 = cy + Math.sin(a1) * r * ((i + 1) % 2 === 0 ? 1 : 0.88);
      const midA = (a0 + a1) / 2;
      const sagR = r * 0.76;
      const mx = cx + Math.cos(midA) * sagR;
      const my = cy + Math.sin(midA) * sagR;
      if (i === 0) ctx.moveTo(x0, y0);
      else ctx.quadraticCurveTo(mx, my, x0, y0);
      if (i < spokes) {
        ctx.quadraticCurveTo(mx, my, x1, y1);
      }
    }
    ctx.stroke();
  }

  // Crisp silk core dot
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.beginPath();
  ctx.arc(cx, cy, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function SpiderCursor() {
  const [enabled, setEnabled] = useState(false);
  const spiderWrapRef = useRef(null);
  const leftLegsRef = useRef(null);
  const rightLegsRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const fineMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const coarseMq = window.matchMedia('(pointer: coarse)');
    const updateEnabled = () => {
      const allow = fineMq.matches && !coarseMq.matches;
      setEnabled(allow);
      document.documentElement.classList.toggle('spider-cursor-enabled', allow);
    };

    updateEnabled();
    fineMq.addEventListener('change', updateEnabled);
    coarseMq.addEventListener('change', updateEnabled);

    return () => {
      fineMq.removeEventListener('change', updateEnabled);
      coarseMq.removeEventListener('change', updateEnabled);
      document.documentElement.classList.remove('spider-cursor-enabled');
    };
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;

    const canvas = canvasRef.current;
    const spiderEl = spiderWrapRef.current;
    const leftLegs = leftLegsRef.current;
    const rightLegs = rightLegsRef.current;
    if (!canvas || !spiderEl || !leftLegs || !rightLegs) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = reducedMq.matches;
    const onReducedChange = (e) => {
      reducedMotion = e.matches;
    };
    reducedMq.addEventListener('change', onReducedChange);

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();

    const state = {
      visible: false,
      hasMoved: false,
      targetX: -100,
      targetY: -100,
      currX: -100,
      currY: -100,
      prevTargetX: -100,
      prevTargetY: -100,
      angle: 0,
      walkPhase: 0,
      lastMoveTime: performance.now(),
      idleStart: 0,
      swingBlend: 0,
      anchorX: 0,
      anchorY: 0,
      drawX: -100,
      drawY: -100,
      webs: [],
    };

    const setVisibility = (show) => {
      state.visible = show;
      spiderEl.style.opacity = show ? '1' : '0';
    };

    const onPointerMove = (e) => {
      if (e.pointerType === 'touch') {
        document.documentElement.classList.remove('spider-cursor-enabled');
        setVisibility(false);
        return;
      }
      document.documentElement.classList.add('spider-cursor-enabled');

      const x = e.clientX;
      const y = e.clientY;
      if (!state.hasMoved) {
        state.hasMoved = true;
        state.currX = x;
        state.currY = y;
        state.prevTargetX = x;
        state.prevTargetY = y;
        state.drawX = x;
        state.drawY = y;
      }
      state.targetX = x;
      state.targetY = y;
      state.anchorX = x;
      state.anchorY = y;
      state.lastMoveTime = performance.now();
      if (!state.visible) setVisibility(true);
    };

    const onMouseLeave = () => {
      setVisibility(false);
      state.swingBlend = 0;
    };

    const onMouseEnter = (e) => {
      if (!state.hasMoved) {
        state.hasMoved = true;
        state.currX = e.clientX;
        state.currY = e.clientY;
      }
      state.targetX = e.clientX;
      state.targetY = e.clientY;
      state.lastMoveTime = performance.now();
      setVisibility(true);
    };

    const onPointerDown = (e) => {
      if (e.pointerType === 'touch' || e.button !== 0) return;
      if (!state.hasMoved) return;

      const now = performance.now();
      const scrollX = window.scrollX;
      const scrollY = window.scrollY;
      state.webs.push({
        startDocX: (state.visible ? state.drawX : e.clientX) + scrollX,
        startDocY: (state.visible ? state.drawY : e.clientY) + scrollY,
        targetDocX: e.clientX + scrollX,
        targetDocY: e.clientY + scrollY,
        createdAt: now,
        shootMs: reducedMotion ? 1 : SHOOT_MS,
        holdMs: reducedMotion ? 450 : HOLD_MS,
        fadeMs: reducedMotion ? 180 : FADE_MS,
        radius: 19 + (state.webs.length % 3) * 3,
      });
    };

    window.addEventListener('resize', resizeCanvas, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('blur', onMouseLeave);
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('mouseenter', onMouseEnter);

    let rafId = 0;
    let prevNow = performance.now();

    const tick = (now) => {
      const dt = Math.min((now - prevNow) / 1000, 0.05);
      prevNow = now;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      if (state.visible && state.hasMoved) {
        const vx = state.targetX - state.currX;
        const vy = state.targetY - state.currY;
        const dist = Math.hypot(vx, vy);

        // Smooth responsive cursor follow
        const lerp = Math.min(1, dt * 28);
        if (dist < 0.35) {
          state.currX = state.targetX;
          state.currY = state.targetY;
        } else {
          state.currX += vx * lerp;
          state.currY += vy * lerp;
        }

        const pointerDelta = Math.hypot(
          state.targetX - state.prevTargetX,
          state.targetY - state.prevTargetY
        );
        state.prevTargetX = state.targetX;
        state.prevTargetY = state.targetY;

        const timeSinceMove = now - state.lastMoveTime;
        const isMoving = dist > 0.6 || pointerDelta > 0.4 || timeSinceMove < 110;
        const isIdle = !reducedMotion && timeSinceMove >= IDLE_DELAY_MS && dist <= 0.6;

        // Smoothly transition into/out of idle swing state
        if (isIdle) {
          if (state.swingBlend === 0) state.idleStart = now;
          state.swingBlend = Math.min(1, state.swingBlend + dt * 4.5);
        } else {
          state.swingBlend = Math.max(0, state.swingBlend - dt * 9);
        }

        // Heading rotation + alternating leg walk
        let legDeg = 0;
        if (isMoving) {
          if (dist > 0.6) {
            const moveAngle = (Math.atan2(vy, vx) * 180) / Math.PI + 90;
            const turnStep = shortestAngleDiff(state.angle, moveAngle);
            state.angle = ((state.angle + turnStep * (reducedMotion ? 1 : Math.min(1, dt * 20))) % 360 + 360) % 360;
          }
          if (!reducedMotion) {
            state.walkPhase += Math.min(dist, 22) * 0.42 + dt * 22;
            legDeg = Math.sin(state.walkPhase) * 14;
          }
        }

        // Calculate pendulum swing offset when idle
        let drawX = state.currX;
        let drawY = state.currY;
        let drawAngle = state.angle;

        if (state.swingBlend > 0.005) {
          const swingElapsed = (now - state.idleStart) / 1000;
          const ropeLen = SWING_RADIUS * state.swingBlend;
          const pendulum = Math.sin(swingElapsed * 2.15) * 0.58 * state.swingBlend;
          const swingOffsetX = Math.sin(pendulum) * ropeLen;
          const swingOffsetY = Math.cos(pendulum) * ropeLen;

          drawX = state.currX * (1 - state.swingBlend) + (state.anchorX + swingOffsetX) * state.swingBlend;
          drawY = state.currY * (1 - state.swingBlend) + (state.anchorY + swingOffsetY) * state.swingBlend;

          // Hang organically facing down with gentle pendulum tilt
          const hangAngle = 180 - (pendulum * 180) / Math.PI;
          const hangDiff = shortestAngleDiff(drawAngle, hangAngle);
          drawAngle += hangDiff * state.swingBlend;

          // Faint ultra-thin silk anchor thread with subtle dark edge for light-surface visibility
          ctx.save();
          ctx.shadowColor = 'rgba(61, 28, 2, 0.36)';
          ctx.shadowBlur = 2;
          ctx.strokeStyle = `rgba(255, 255, 255, ${0.58 * state.swingBlend})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(state.anchorX, state.anchorY);
          ctx.lineTo(drawX, drawY);
          ctx.stroke();

          ctx.fillStyle = `rgba(255, 255, 255, ${0.72 * state.swingBlend})`;
          ctx.beginPath();
          ctx.arc(state.anchorX, state.anchorY, 1.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        state.drawX = drawX;
        state.drawY = drawY;

        spiderEl.style.transform = `translate3d(${(drawX - 12).toFixed(2)}px, ${(drawY - 12).toFixed(2)}px, 0) rotate(${drawAngle.toFixed(2)}deg)`;
        leftLegs.setAttribute('transform', `rotate(${legDeg.toFixed(2)} 16 15)`);
        rightLegs.setAttribute('transform', `rotate(${(-legDeg).toFixed(2)} 16 15)`);
      }

      // Render active web-shooting strands and click web splashes
      if (state.webs.length > 0) {
        const scrollX = window.scrollX;
        const scrollY = window.scrollY;
        const nextWebs = [];

        for (const web of state.webs) {
          const age = now - web.createdAt;
          const totalLife = web.shootMs + web.holdMs + web.fadeMs;
          if (age >= totalLife) continue;

          nextWebs.push(web);

          const sx = web.startDocX - scrollX;
          const sy = web.startDocY - scrollY;
          const tx = web.targetDocX - scrollX;
          const ty = web.targetDocY - scrollY;

          if (age < web.shootMs) {
            const p = age / web.shootMs;
            const curEndX = sx + (tx - sx) * p;
            const curEndY = sy + (ty - sy) * p;
            ctx.save();
            ctx.shadowColor = 'rgba(61, 28, 2, 0.36)';
            ctx.shadowBlur = 2;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(curEndX, curEndY);
            ctx.stroke();
            ctx.restore();
          } else {
            const afterShoot = age - web.shootMs;
            // Quick strand fade right after shooting finishes
            if (afterShoot < 160) {
              const strandAlpha = 0.72 * (1 - afterShoot / 160);
              ctx.save();
              ctx.shadowColor = 'rgba(61, 28, 2, 0.32)';
              ctx.shadowBlur = 2;
              ctx.strokeStyle = `rgba(255, 255, 255, ${strandAlpha.toFixed(3)})`;
              ctx.lineWidth = 1.1;
              ctx.beginPath();
              ctx.moveTo(sx, sy);
              ctx.lineTo(tx, ty);
              ctx.stroke();
              ctx.restore();
            }

            let splashAlpha = 0.82;
            if (afterShoot > web.holdMs) {
              const fadeProg = (afterShoot - web.holdMs) / web.fadeMs;
              splashAlpha = 0.82 * (1 - fadeProg);
            }
            drawWebSplash(ctx, tx, ty, web.radius, splashAlpha);
          }
        }
        state.webs = nextWebs;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      reducedMq.removeEventListener('change', onReducedChange);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('blur', onMouseLeave);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('mouseenter', onMouseEnter);
      document.documentElement.classList.remove('spider-cursor-enabled');
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[2147483646]"
      />
      <div
        ref={spiderWrapRef}
        aria-hidden="true"
        style={{
          opacity: 0,
          zIndex: 2147483647,
          filter:
            'drop-shadow(0 0 1.6px rgba(255, 255, 255, 0.92)) drop-shadow(0 2px 5px rgba(0, 0, 0, 0.65))',
        }}
        className="pointer-events-none fixed top-0 left-0 h-6 w-6 will-change-transform"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="block h-6 w-6"
        >
          {/* Separate Left Legs Group */}
          <g
            ref={leftLegsRef}
            data-legs="left"
            stroke="#0A0A0C"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M13 13 L8 8 L6 3" />
            <path d="M12.5 14.5 L6.5 12.5 L3.5 8.5" />
            <path d="M12.5 16.5 L6 18.5 L3.5 23.5" />
            <path d="M13.5 18.5 L8.5 24 L7 29.5" />
          </g>

          {/* Separate Right Legs Group */}
          <g
            ref={rightLegsRef}
            data-legs="right"
            stroke="#0A0A0C"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 13 L24 8 L26 3" />
            <path d="M19.5 14.5 L25.5 12.5 L28.5 8.5" />
            <path d="M19.5 16.5 L26 18.5 L28.5 23.5" />
            <path d="M18.5 18.5 L23.5 24 L25 29.5" />
          </g>

          {/* Abdomen + Cephalothorax */}
          <ellipse cx="16" cy="20" rx="4.2" ry="5.5" fill="#0B0B0D" />
          <circle cx="16" cy="12.6" r="2.8" fill="#0B0B0D" />

          {/* Classic Spider-Man Crimson Emblem / Hourglass */}
          <path d="M16 17.1 L17.9 19.3 L16.7 20.1 L17.8 22.8 L16 21.1 L14.2 22.8 L15.3 20.1 L14.1 19.3 Z" fill="#DC143C" />
          <circle cx="16" cy="12.5" r="0.9" fill="#DC143C" />

          {/* Spider-Man Eyes */}
          <path d="M14.3 10.6 L15.4 11.4 L14.1 11.9 Z" fill="#FAF8F5" />
          <path d="M17.7 10.6 L16.6 11.4 L17.9 11.9 Z" fill="#FAF8F5" />
        </svg>
      </div>
    </>
  );
}
