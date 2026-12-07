// Sumi-e brush stroke painter (adapted from charles-hero-effects/kit/stroke.js with clean React dispose)
const lerp = (a, b, p) => a + (b - a) * p;
const easeInOut = (u) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2);
const easeOut = (u) => 1 - (1 - u) ** 3;

function loadImage(src) {
  const im = new Image();
  im.src = src;
  return im.decode().then(() => im);
}

function samplePath(path, iw, ih) {
  const pts = [];
  if (path.circle) {
    const { centre, r, start, sweep } = path.circle;
    const cx = centre[0] * iw;
    const cy = centre[1] * ih;
    const R = r * iw;
    const n = Math.max(16, Math.ceil((R * Math.abs(sweep) * Math.PI) / 180 / 2));
    for (let i = 0; i <= n; i += 1) {
      const a = ((start + (sweep * i) / n) * Math.PI) / 180;
      pts.push([cx + R * Math.sin(a), cy - R * Math.cos(a)]);
    }
  } else if (path.line) {
    const [[x0, y0], [x1, y1]] = path.line.map(([x, y]) => [x * iw, y * ih]);
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2));
    for (let i = 0; i <= n; i += 1) {
      pts.push([lerp(x0, x1, i / n), lerp(y0, y1, i / n)]);
    }
  }
  const len = [0];
  for (let i = 1; i < pts.length; i += 1) {
    len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }
  return { pts, len, total: len[len.length - 1] };
}

function extendPath(s, ext) {
  const [a, b] = [s.pts[0], s.pts[1]];
  const [y, z] = [s.pts[s.pts.length - 2], s.pts[s.pts.length - 1]];
  const unit = (p, q) => {
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    return [(q[0] - p[0]) / d, (q[1] - p[1]) / d];
  };
  const t0 = unit(a, b);
  const t1 = unit(y, z);
  const pts = [
    [a[0] - t0[0] * ext, a[1] - t0[1] * ext],
    ...s.pts,
    [z[0] + t1[0] * ext, z[1] + t1[1] * ext],
  ];
  const len = [0];
  for (let i = 1; i < pts.length; i += 1) {
    len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }
  return { pts, len, total: len[len.length - 1] };
}

function pointAt(s, L) {
  let i = 1;
  while (i < s.len.length - 1 && s.len[i] < L) i += 1;
  const a = s.pts[i - 1];
  const b = s.pts[i];
  const seg = s.len[i] - s.len[i - 1] || 1;
  const u = Math.min(1, Math.max(0, (L - s.len[i - 1]) / seg));
  return { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u) };
}

export async function brushStroke(el, opts) {
  const o = {
    rotate: 0,
    width: null,
    pace: (u) => u + 0.075 * Math.sin(2 * Math.PI * u),
    down: 0.16,
    up: 0.84,
    ...opts,
  };

  const ink = await loadImage(o.ink);
  const iw = ink.naturalWidth;
  const ih = ink.naturalHeight;
  const reveal = 1.3 * ((o.path.width ?? o.width ?? 0.19) * iw);
  const S = extendPath(samplePath(o.path, iw, ih), reveal / 2);
  const brushIm = o.brush ? await loadImage(o.brush.src) : null;

  const mkCanvas = (cls) => {
    const c = document.createElement('canvas');
    c.className = cls;
    c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none';
    return c;
  };
  const inkCv = mkCanvas('ink');
  inkCv.style.mixBlendMode = 'multiply';
  const brushCv = mkCanvas('brush');
  const tmp = document.createElement('canvas');
  el.append(inkCv, brushCv);

  let dpr = 1;
  let W = 0;
  let H = 0;
  let last = null;
  let lastP = 0;
  let disposed = false;

  const val = (v) => (typeof v === 'function' ? v(W, H) : v);
  const box = () => val(o.box);
  const k = () => box()[2] / iw;

  const toEl = (x, y) => {
    const b = box();
    const s = k();
    const cx = iw / 2;
    const cy = ih / 2;
    const a = (o.rotate * Math.PI) / 180;
    const dx = (x - cx) * s;
    const dy = (y - cy) * s;
    return [
      b[0] + cx * s + dx * Math.cos(a) - dy * Math.sin(a),
      b[1] + cy * s + dx * Math.sin(a) + dy * Math.cos(a),
    ];
  };

  const place = (c) => {
    const b = box();
    const s = k();
    const a = (o.rotate * Math.PI) / 180;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.translate(b[0] + (iw * s) / 2, b[1] + (ih * s) / 2);
    c.rotate(a);
    c.scale(s, s);
    c.translate(-iw / 2, -ih / 2);
  };

  const resize = () => {
    if (disposed) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = el.clientWidth;
    H = el.clientHeight;
    for (const c of [inkCv, brushCv, tmp]) {
      c.width = Math.max(1, Math.round(W * dpr));
      c.height = Math.max(1, Math.round(H * dpr));
    }
  };

  const layInk = (L) => {
    const c = inkCv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, inkCv.width, inkCv.height);
    if (L <= 0 || !W || !H) return;
    place(c);
    if (L >= S.total) {
      c.drawImage(ink, 0, 0);
      return;
    }
    c.beginPath();
    c.moveTo(...S.pts[0]);
    for (let i = 1; i < S.pts.length && S.len[i] <= L; i += 1) {
      c.lineTo(...S.pts[i]);
    }
    const e = pointAt(S, L);
    c.lineTo(e.x, e.y);
    c.lineWidth = reveal;
    c.lineCap = 'butt';
    c.lineJoin = 'round';
    c.strokeStyle = '#000';
    c.stroke();
    c.globalCompositeOperation = 'source-in';
    c.drawImage(ink, 0, 0);
    c.globalCompositeOperation = 'source-over';
  };

  const B = o.brush && {
    tip: [0, 0],
    height: 460,
    rest: [320, -480],
    keep: 0.35,
    max: 360,
    from: null,
    ...o.brush,
  };

  const drawBrush = (pt, dir, blur) => {
    const c = brushCv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, brushCv.width, brushCv.height);
    if (!pt || !brushIm || !W || !H) return;
    const h = val(B.height);
    const s = h / brushIm.naturalHeight;
    const w = brushIm.naturalWidth * s;
    const x0 = pt[0] - B.tip[0] * s;
    const y0 = pt[1] - B.tip[1] * s;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (blur < 1) {
      c.drawImage(brushIm, x0, y0, w, h);
      return;
    }
    const t = tmp.getContext('2d');
    t.setTransform(1, 0, 0, 1, 0, 0);
    t.clearRect(0, 0, tmp.width, tmp.height);
    t.setTransform(dpr, 0, 0, dpr, 0, 0);
    t.globalCompositeOperation = 'lighter';
    const n = 12;
    t.globalAlpha = 1 / n;
    for (let i = 0; i < n; i += 1) {
      const d = lerp(-0.5, 1, i / (n - 1)) * blur;
      t.drawImage(brushIm, x0 - dir[0] * d, y0 - dir[1] * d, w, h);
    }
    t.globalAlpha = 1;
    t.globalCompositeOperation = 'source-over';
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(tmp, 0, 0);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.globalAlpha = B.keep;
    c.drawImage(brushIm, x0, y0, w, h);
    c.globalAlpha = 1;
  };

  const startPt = () => {
    const a = pointAt(S, 0);
    return toEl(a.x, a.y);
  };
  const endPt = () => {
    const a = pointAt(S, S.total);
    const p = toEl(a.x, a.y);
    const r = val(B.rest);
    return [p[0] + r[0], p[1] + r[1]];
  };
  const poised = () => val(B.poised) || val(B.from) || [W + val(B.height), -val(B.height)];

  const api = {
    set(p) {
      if (disposed) return;
      lastP = p;
      if (!B) {
        layInk(S.total * Math.min(1, Math.max(0, o.pace(p))));
        return;
      }
      let pt;
      let L;
      if (p <= 0) {
        pt = val(B.poised) || null;
        L = 0;
      } else if (p >= 1) {
        pt = null;
        L = S.total;
      } else if (p < o.down) {
        const u = easeInOut(p / o.down);
        const a = poised();
        const b = startPt();
        const lift = Math.sin(Math.PI * u) * 38;
        pt = [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - lift];
        L = 0;
      } else if (p < o.up) {
        L = S.total * Math.min(1, Math.max(0, o.pace((p - o.down) / (o.up - o.down))));
        const e = pointAt(S, L);
        pt = toEl(e.x, e.y);
      } else {
        const u = easeOut((p - o.up) / (1 - o.up));
        const a = pointAt(S, S.total);
        const b = toEl(a.x, a.y);
        const c = endPt();
        pt = [lerp(b[0], c[0], u), lerp(b[1], c[1], u)];
        L = S.total;
      }
      layInk(L);
      let blur = 0;
      let dir = [1, 0];
      if (last && pt && last.pt && p > 0 && p < 1 && Math.abs(p - last.p) > 1e-5) {
        const d = [pt[0] - last.pt[0], pt[1] - last.pt[1]];
        const dist = Math.hypot(...d);
        if (dist > 0.5) {
          blur = Math.min(B.max, (dist / Math.abs(p - last.p)) * 0.045);
          dir = [d[0] / dist, d[1] / dist];
        }
      }
      drawBrush(pt, dir, blur);
      last = { p, pt };
    },
    dispose() {
      disposed = true;
      ro.disconnect();
      inkCv.remove();
      brushCv.remove();
    },
  };

  resize();
  api.set(0);

  const ro = new ResizeObserver(() => {
    requestAnimationFrame(() => {
      resize();
      last = null;
      api.set(lastP);
    });
  });
  ro.observe(el);

  return api;
}
