// موتور هندسی مشترک: نقاط، مسیر، طول، نمونه‌گیری، جابه‌جایی (جای دوخت)

export const pt = (x, y) => ({ x, y });
export const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y });
export const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
export const mul = (a, k) => ({ x: a.x * k, y: a.y * k });
export const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
export const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
export const mid = (a, b) => lerp(a, b, 0.5);
export const len = (v) => Math.hypot(v.x, v.y);
export const norm = (v) => {
  const l = len(v) || 1;
  return { x: v.x / l, y: v.y / l };
};

export function cubicPoint(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return {
    x: a * p0.x + b * p1.x + c * p2.x + d * p3.x,
    y: a * p0.y + b * p1.y + c * p2.y + d * p3.y,
  };
}

export function cubicLength(p0, p1, p2, p3, steps = 60) {
  let total = 0;
  let prev = p0;
  for (let i = 1; i <= steps; i += 1) {
    const cur = cubicPoint(p0, p1, p2, p3, i / steps);
    total += dist(prev, cur);
    prev = cur;
  }
  return total;
}

export class Path {
  constructor() {
    this.cmds = [];
    this.closed = false;
  }

  moveTo(x, y) { this.cmds.push({ t: 'M', x, y }); return this; }
  lineTo(x, y) { this.cmds.push({ t: 'L', x, y }); return this; }
  curveTo(c1x, c1y, c2x, c2y, x, y) {
    this.cmds.push({ t: 'C', c1x, c1y, c2x, c2y, x, y });
    return this;
  }
  quadTo(cx, cy, x, y) {
    // تبدیل درجه دوم به درجه سوم
    const prev = this.currentPoint();
    const c1 = lerp(prev, pt(cx, cy), 2 / 3);
    const c2 = lerp(pt(x, y), pt(cx, cy), 2 / 3);
    return this.curveTo(c1.x, c1.y, c2.x, c2.y, x, y);
  }
  close() { this.closed = true; this.cmds.push({ t: 'Z' }); return this; }

  currentPoint() {
    for (let i = this.cmds.length - 1; i >= 0; i -= 1) {
      const c = this.cmds[i];
      if (c.t !== 'Z') return pt(c.x, c.y);
    }
    return pt(0, 0);
  }

  startPoint() {
    const first = this.cmds.find((c) => c.t === 'M');
    return first ? pt(first.x, first.y) : pt(0, 0);
  }

  clone() {
    const p = new Path();
    p.cmds = this.cmds.map((c) => ({ ...c }));
    p.closed = this.closed;
    return p;
  }

  map(fn) {
    const p = new Path();
    p.closed = this.closed;
    p.cmds = this.cmds.map((c) => {
      if (c.t === 'M' || c.t === 'L') {
        const q = fn(pt(c.x, c.y));
        return { t: c.t, x: q.x, y: q.y };
      }
      if (c.t === 'C') {
        const c1 = fn(pt(c.c1x, c.c1y));
        const c2 = fn(pt(c.c2x, c.c2y));
        const e = fn(pt(c.x, c.y));
        return { t: 'C', c1x: c1.x, c1y: c1.y, c2x: c2.x, c2y: c2.y, x: e.x, y: e.y };
      }
      return { ...c };
    });
    return p;
  }

  translate(dx, dy) { return this.map((p) => pt(p.x + dx, p.y + dy)); }

  rotate(deg, cx = 0, cy = 0) {
    const r = (deg * Math.PI) / 180;
    const cos = Math.cos(r);
    const sin = Math.sin(r);
    return this.map((p) => {
      const x = p.x - cx;
      const y = p.y - cy;
      return pt(cx + x * cos - y * sin, cy + x * sin + y * cos);
    });
  }

  scale(k, cx = 0, cy = 0) {
    return this.map((p) => pt(cx + (p.x - cx) * k, cy + (p.y - cy) * k));
  }

  sample(step = 1) {
    const out = [];
    const push = (p) => {
      if (!out.length) { out.push(p); return; }
      const last = out[out.length - 1];
      if (dist(last, p) > 1e-6) out.push(p);
    };
    let cur = pt(0, 0);
    let start = pt(0, 0);
    for (const c of this.cmds) {
      if (c.t === 'M') {
        cur = pt(c.x, c.y);
        start = cur;
        push(cur);
      } else if (c.t === 'L') {
        const target = pt(c.x, c.y);
        const d = dist(cur, target);
        const n = Math.max(1, Math.ceil(d / Math.max(step, 0.15)));
        for (let i = 1; i <= n; i += 1) push(lerp(cur, target, i / n));
        cur = target;
      } else if (c.t === 'C') {
        const p0 = cur;
        const p1 = pt(c.c1x, c.c1y);
        const p2 = pt(c.c2x, c.c2y);
        const p3 = pt(c.x, c.y);
        const n = 48;
        for (let i = 1; i <= n; i += 1) push(cubicPoint(p0, p1, p2, p3, i / n));
        cur = p3;
      } else if (c.t === 'Z') {
        push(start);
        cur = start;
      }
    }
    if (this.closed && out.length > 1 && dist(out[0], out[out.length - 1]) > 1e-6) out.push(out[0]);
    return out;
  }

  length() {
    const pts = this.sample(0.5);
    let total = 0;
    for (let i = 1; i < pts.length; i += 1) total += dist(pts[i - 1], pts[i]);
    return total;
  }

  bounds() {
    const pts = this.sample(1);
    let minX = Infinity; let minY = Infinity; let maxX = -Infinity; let maxY = -Infinity;
    for (const p of pts) {
      minX = Math.min(minX, p.x); minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y);
    }
    if (!Number.isFinite(minX)) return { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0 };
    return {
      minX, minY, maxX, maxY,
      width: maxX - minX, height: maxY - minY,
      cx: (minX + maxX) / 2, cy: (minY + maxY) / 2,
    };
  }

  toD(precision = 2) {
    const f = (v) => Number(v.toFixed(precision));
    let d = '';
    for (const c of this.cmds) {
      if (c.t === 'M') d += `M${f(c.x)} ${f(c.y)} `;
      else if (c.t === 'L') d += `L${f(c.x)} ${f(c.y)} `;
      else if (c.t === 'C') {
        d += `C${f(c.c1x)} ${f(c.c1y)} ${f(c.c2x)} ${f(c.c2y)} ${f(c.x)} ${f(c.y)} `;
      } else if (c.t === 'Z') d += 'Z ';
    }
    return d.trim();
  }
}

export function signedArea(points) {
  let area = 0;
  for (let i = 0; i < points.length; i += 1) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    area += a.x * b.y - b.x * a.y;
  }
  return area / 2;
}

export function polygonPath(points, close = true) {
  const p = new Path();
  if (!points.length) return p;
  p.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i += 1) p.lineTo(points[i].x, points[i].y);
  if (close) p.close();
  return p;
}

// جای دوخت: بزرگ کردن قطعه به سمت بیرون به اندازه d
export function offsetClosed(path, d, step = 1) {
  if (!d) return path.clone();
  const pts = path.sample(step);
  if (pts.length < 4) return path.clone();
  if (dist(pts[0], pts[pts.length - 1]) < 1e-6) pts.pop();
  const area = signedArea(pts);
  const sign = area >= 0 ? 1 : -1;
  const n = pts.length;
  const normals = [];
  for (let i = 0; i < n; i += 1) {
    const prev = pts[(i - 1 + n) % n];
    const next = pts[(i + 1) % n];
    const t = norm(sub(next, prev));
    // برای محیط با مساحت مثبت، داخلی سمت چپ است؛ بیرون = چرخش ۹۰- درجه
    normals.push(pt(sign * t.y, -sign * t.x));
  }
  const out = new Path();
  const moved = [];
  for (let i = 0; i < n; i += 1) {
    const p = pts[i];
    const nn = normals[i];
    // تصحیح گوشه با میانگین دو بردار مجاور
    const nm = norm(add(nn, normals[(i + 1) % n]));
    const cosFactor = Math.max(0.5, nn.x * nm.x + nn.y * nm.y);
    const scaleFactor = Math.min(2.2, 1 / cosFactor);
    moved.push(pt(p.x + nm.x * d * scaleFactor, p.y + nm.y * d * scaleFactor));
  }
  out.moveTo(moved[0].x, moved[0].y);
  for (let i = 1; i < moved.length; i += 1) out.lineTo(moved[i].x, moved[i].y);
  out.close();
  return out;
}

// نوار (برای یقه، سرآستین، کمربند، سجاف)
export function bandPath(length, height, cups = 0, segments = 24) {
  // cups: میزان انحنا (مثبت = قوس به سمت بالا)
  const p = new Path();
  const rise = cups;
  p.moveTo(0, 0);
  for (let i = 1; i <= segments; i += 1) {
    const t = i / segments;
    const x = length * t;
    const y = -Math.sin(Math.PI * t) * rise;
    p.lineTo(x, y);
  }
  p.lineTo(length, height - rise);
  for (let i = segments - 1; i >= 0; i -= 1) {
    const t = i / segments;
    const x = length * t;
    const y = height - rise + Math.sin(Math.PI * t) * 0;
    p.lineTo(x, y);
  }
  p.close();
  return p;
}

// قطاع دایره (دامن کلوش)
export function sectorPath(rInner, rOuter, a0, a1, segments = 90) {
  const p = new Path();
  const startInner = pt(Math.cos(a0) * rInner, Math.sin(a0) * rInner);
  p.moveTo(startInner.x, startInner.y);
  for (let i = 1; i <= segments; i += 1) {
    const a = a0 + ((a1 - a0) * i) / segments;
    p.lineTo(Math.cos(a) * rOuter, Math.sin(a) * rOuter);
  }
  for (let i = segments; i >= 0; i -= 1) {
    const a = a0 + ((a1 - a0) * i) / segments;
    p.lineTo(Math.cos(a) * rInner, Math.sin(a) * rInner);
  }
  p.close();
  return p;
}

// مستطیل ساده
export function rectPath(width, height, rounded = 0) {
  const p = new Path();
  if (!rounded) {
    p.moveTo(0, 0).lineTo(width, 0).lineTo(width, height).lineTo(0, height).close();
    return p;
  }
  p.moveTo(rounded, 0)
    .lineTo(width - rounded, 0)
    .curveTo(width, 0, width, 0, width, rounded)
    .lineTo(width, height - rounded)
    .curveTo(width, height, width, height, width - rounded, height)
    .lineTo(rounded, height)
    .curveTo(0, height, 0, height, 0, height - rounded)
    .lineTo(0, rounded)
    .curveTo(0, 0, 0, 0, rounded, 0)
    .close();
  return p;
}

export const round1 = (v) => Math.round(v * 10) / 10;
export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
