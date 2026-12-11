// نمایش سه‌بعدی: مدل از سطوح دوار (loft) ساخته‌شده از اندازه‌های واقعی و فرم انتخاب‌شده
import { itemById } from '../data/library.js';
import { fabricById } from '../data/fabrics.js';

const RING_POINTS = 40;

function ellipseRing(cx, cy, cz, rx, rz, n = RING_POINTS) {
  const pts = [];
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * Math.PI * 2;
    pts.push({ x: cx + Math.cos(a) * rx, y: cy, z: cz + Math.sin(a) * rz });
  }
  return pts;
}

// مقدار عددی یک پارامتر با بازنویسی کاربر
export function paramValue(item, state, key, fallback = 0) {
  if (!item) return fallback;
  const def = item.params ? item.params[key] : undefined;
  let base = def;
  if (def && typeof def === 'object' && 'def' in def) base = def.def;
  const over = state.params && state.params[item.id] ? state.params[item.id][key] : undefined;
  const v = over !== undefined ? Number(over) : Number(base);
  return Number.isFinite(v) ? v : fallback;
}

// ساخت مدل از اندازه‌ها و انتخاب‌های طراحی
export function buildModel(state) {
  const M = state.body;
  const E = state.ease;
  const design = state.design || {};
  const sil = design.silhouette ? itemById(design.silhouette) : null;
  const garment = design.garment ? itemById(design.garment) : null;
  const sleeve = design.sleeve ? itemById(design.sleeve) : null;
  const fabric = fabricById(design.fabric);

  const flare = paramValue(sil, state, 'hemFlare', 1.3);
  const bustEase = E.bust || 6;
  const waistEase = E.waist || 4;
  const hipEase = E.hip || 5;

  const waistY = M.backLength;
  const bustY = M.scyeDepth;
  const hipY = M.backLength + Math.max(14, M.hip * 0.22);
  const neckY = 0;

  const add = (v) => Math.max(0, v);

  const bodyRings = [
    { y: neckY - 2, rx: add(M.neck / 6.2), rz: add(M.neck / 7.5) },
    { y: neckY + 4, rx: add(M.shoulder / 3.1), rz: add(M.shoulder / 4.6) },
    { y: bustY, rx: add(M.bust / 6.3), rz: add(M.bust / 8.2) },
    { y: waistY, rx: add(M.waist / 6.4), rz: add(M.waist / 8.6) },
    { y: hipY, rx: add(M.hip / 6.2), rz: add(M.hip / 8.0) },
    { y: hipY + M.inseam * 0.35, rx: add(M.thigh / 6.6), rz: add(M.thigh / 7.6) },
    { y: hipY + M.inseam * 0.62, rx: add(M.knee / 6.4), rz: add(M.knee / 7.4) },
    { y: hipY + M.inseam * 0.92, rx: add(M.calf / 6.6), rz: add(M.calf / 7.8) },
    { y: hipY + M.inseam, rx: add(M.ankle / 6.2), rz: add(M.ankle / 7.4) },
  ];

  const garmentRings = [];
  const hasTop = garment ? garment.top !== false : true;
  const bottomItem = design.bottom ? itemById(design.bottom) : null;
  const bottomKind = bottomItem ? (bottomItem.bottomKind || 'skirt') : (garment ? garment.bottomKind : null);
  const lengthFactor = paramValue(garment, state, 'length', 1);
  const hemY = bottomKind === 'pants' || bottomKind === 'shorts'
    ? hipY + M.inseam * 0.86
    : waistY + (M.skirtLength || 58) * lengthFactor * 0.85;

  if (hasTop) {
    garmentRings.push({ y: neckY + 1, rx: add(M.neck / 6.0 + 0.4), rz: add(M.neck / 7.0 + 0.4) });
    garmentRings.push({ y: neckY + 5, rx: add(M.shoulder / 3.0 + bustEase / 9), rz: add(M.shoulder / 4.4) });
    garmentRings.push({ y: bustY, rx: add(M.bust / 6.2 + bustEase / 12.5), rz: add(M.bust / 8.0 + bustEase / 15) });
    garmentRings.push({ y: waistY, rx: add(M.waist / 6.2 + waistEase / 12), rz: add(M.waist / 8.4 + waistEase / 14) });
    garmentRings.push({ y: hipY, rx: add(M.hip / 6.1 + hipEase / 13), rz: add(M.hip / 7.8 + hipEase / 14) });
  }
  if (bottomKind === 'skirt') {
    garmentRings.push({ y: hemY, rx: add((M.hip / 6.1) * flare + hipEase / 13),
      rz: add((M.hip / 7.8) * flare + hipEase / 14) });
  }

  const arms = [];
  if (sleeve && sleeve.pattern !== 'sleeve.sleeveless') {
    const lenFactor = Math.min(1.1, paramValue(sleeve, state, 'length', 0.6));
    const armLen = M.armLength * lenFactor;
    const offsetX = M.shoulder / 3.0 + 1;
    const startY = neckY + 6;
    const r0 = M.bicep / 6.4 + 1.2;
    const r1 = Math.max(2.4, (M.bicep / 6.4) * 0.86);
    const r2 = Math.max(1.8, M.wrist / 6.4 + 0.8);
    const steps = 6;
    const arm = { side: 1, rings: [] };
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const y = startY + armLen * t * 0.92;
      const x = offsetX + armLen * 0.16 * t;
      const r = i === 0 ? r0 : (t < 0.5 ? lerpNum(r0, r1, t * 2) : lerpNum(r1, r2, (t - 0.5) * 2));
      arm.rings.push({ x, y, r });
    }
    arms.push(arm);
  }

  const legs = [];
  if (bottomKind === 'pants' || bottomKind === 'shorts') {
    const legLen = (bottomKind === 'shorts' ? M.inseam * 0.35 : M.inseam * 0.88);
    for (const side of [-1, 1]) {
      const rings = [];
      const steps = 5;
      for (let i = 0; i <= steps; i += 1) {
        const t = i / steps;
        const y = hipY - 2 + legLen * t;
        const rx = lerpNum(M.hip / 6.2, M.knee / 6.6, t) * (bottomKind === 'shorts' ? 1.05 : 1);
        const rz = lerpNum(M.hip / 8.0, M.knee / 7.6, t);
        const cx = side * (M.hip / 14);
        rings.push({ cx, cy: y, rx, rz });
      }
      legs.push({ side, rings });
    }
  }

  return {
    bodyRings, garmentRings, arms, legs,
    color: fabric ? fabric.color : '#d9d9d9',
    sheen: fabric ? fabric.sheen : 0.1,
    hasTop, bottomKind, hemY, waistY, bustY, hipY,
  };
}

function lerpNum(a, b, t) {
  return a + (b - a) * t;
}

function tubeMesh(rings, n = 18) {
  const mesh = [];
  for (let i = 0; i < rings.length - 1; i += 1) {
    const r0 = rings[i];
    const r1 = rings[i + 1];
    for (let j = 0; j < n; j += 1) {
      const a0 = (j / n) * Math.PI * 2;
      const a1 = ((j + 1) / n) * Math.PI * 2;
      const p = (r, a) => ({
        x: (r.cx || 0) + Math.cos(a) * r.rx,
        y: r.cy,
        z: Math.sin(a) * r.rz,
      });
      mesh.push({
        p: [p(r0, a0), p(r0, a1), p(r1, a1), p(r1, a0)],
      });
    }
  }
  return mesh;
}

function garmentMesh(rings) {
  const mesh = [];
  for (let i = 0; i < rings.length - 1; i += 1) {
    const r0 = rings[i];
    const r1 = rings[i + 1];
    const a = ellipseRing(0, r0.y, 0, r0.rx, r0.rz);
    const b = ellipseRing(0, r1.y, 0, r1.rx, r1.rz);
    for (let j = 0; j < a.length; j += 1) {
      const k = (j + 1) % a.length;
      mesh.push({ p: [a[j], a[k], b[k], b[j]] });
    }
  }
  return mesh;
}

export class Viewer3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.yaw = 0.35;
    this.pitch = -0.12;
    this.dist = 220;
    this.focal = 620;
    this.model = null;
    this.dragging = false;
    this.lastX = 0;
    this.lastY = 0;
    this.raf = 0;
    this.bind();
    this.resize();
  }

  bind() {
    const c = this.canvas;
    const down = (e) => {
      this.dragging = true;
      const t = e.touches ? e.touches[0] : e;
      this.lastX = t.clientX;
      this.lastY = t.clientY;
    };
    const move = (e) => {
      if (!this.dragging) return;
      const t = e.touches ? e.touches[0] : e;
      const dx = t.clientX - this.lastX;
      const dy = t.clientY - this.lastY;
      this.lastX = t.clientX;
      this.lastY = t.clientY;
      this.yaw += dx * 0.01;
      this.pitch = Math.max(-0.9, Math.min(0.9, this.pitch + dy * 0.006));
      this.draw();
      if (e.cancelable) e.preventDefault();
    };
    const up = () => { this.dragging = false; };
    c.addEventListener('mousedown', down);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    c.addEventListener('touchstart', down, { passive: true });
    c.addEventListener('touchmove', move, { passive: false });
    c.addEventListener('touchend', up);
    c.addEventListener('wheel', (e) => {
      this.dist = Math.max(90, Math.min(420, this.dist + e.deltaY * 0.12));
      this.draw();
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
  }

  resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(280, rect.width || this.w || 320);
    const h = Math.max(300, rect.height || this.h || 380);
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.w = w;
    this.h = h;
    this.draw();
  }

  setState(state) {
    try {
      this.model = buildModel(state);
    } catch (err) {
      this.model = null;
    }
    this.draw();
  }

  setModel(model) {
    this.model = model;
    this.draw();
  }

  project(p) {
    const cy = Math.cos(this.yaw);
    const sy = Math.sin(this.yaw);
    const x1 = p.x * cy - p.z * sy;
    const z1 = p.x * sy + p.z * cy;
    const cp = Math.cos(this.pitch);
    const sp = Math.sin(this.pitch);
    const y1 = p.y * cp + z1 * sp;
    const z2 = -p.y * sp + z1 * cp;
    const zc = z2 + this.dist;
    const k = this.focal / Math.max(40, zc);
    return { x: this.w / 2 + x1 * k, y: this.h * 0.44 + y1 * k, z: zc, k };
  }

  draw() {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.clearRect(0, 0, this.w, this.h);
    // پس‌زمینه
    const g = ctx.createLinearGradient(0, 0, 0, this.h);
    g.addColorStop(0, '#f7f8fb');
    g.addColorStop(1, '#e8ecf3');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, this.w, this.h);

    if (!this.model) {
      ctx.fillStyle = '#8a94a6';
      ctx.font = '14px Tahoma, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('مدل سه‌بعدی آماده نیست', this.w / 2, this.h / 2);
      return;
    }

    const model = this.model;
    const quads = [];

    const pushMesh = (mesh, color, shade) => {
      for (const q of mesh) {
        const pts = q.p.map((p) => this.project(p));
        const depth = (pts[0].z + pts[1].z + pts[2].z + pts[3].z) / 4;
        // نرمال تقریبی
        const [a, b, c] = q.p;
        const u = { x: b.x - a.x, y: b.y - a.y, z: b.z - a.z };
        const v = { x: c.x - a.x, y: c.y - a.y, z: c.z - a.z };
        const n = {
          x: u.y * v.z - u.z * v.y,
          y: u.z * v.x - u.x * v.z,
          z: u.x * v.y - u.y * v.x,
        };
        const nl = Math.hypot(n.x, n.y, n.z) || 1;
        const light = 0.55 + 0.45 * Math.abs((n.x * 0.35 + n.y * 0.5 + n.z * 0.8) / nl);
        quads.push({ pts, depth, color, light: light * shade });
      }
    };

    // بدن
    pushMesh(tubeMesh(model.bodyRings, 20), '#d8d2cb', 1);
    // لباس
    pushMesh(garmentMesh(model.garmentRings), model.color, 1);

    // آستین‌ها
    for (const arm of model.arms) {
      for (const side of [-1, 1]) {
        const rings = arm.rings.map((r) => ({
          cx: r.x * side, cy: r.y, rx: r.r, rz: r.r * 0.85,
        }));
        pushMesh(tubeMesh(rings, 14), model.color, 0.96);
      }
    }

    // پاچه‌ها
    for (const leg of model.legs) {
      pushMesh(tubeMesh(leg.rings, 14), model.color, 0.94);
    }

    quads.sort((a, b) => b.depth - a.depth);
    for (const q of quads) {
      const shade = Math.min(1.15, Math.max(0.45, q.light));
      ctx.fillStyle = shadeColor(q.color, shade);
      ctx.beginPath();
      ctx.moveTo(q.pts[0].x, q.pts[0].y);
      for (let i = 1; i < q.pts.length; i += 1) ctx.lineTo(q.pts[i].x, q.pts[i].y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = shadeColor(q.color, shade * 0.93);
      ctx.lineWidth = 0.4;
      ctx.stroke();
    }

    // زمین
    ctx.strokeStyle = 'rgba(90,100,120,0.18)';
    ctx.beginPath();
    ctx.ellipse(this.w / 2, this.h * 0.94, this.w * 0.3, 12, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  zoomBy(k) {
    this.dist = Math.max(90, Math.min(420, this.dist * k));
    this.draw();
  }

  resetView() {
    this.yaw = 0.35;
    this.pitch = -0.12;
    this.dist = 220;
    this.draw();
  }

  rotateDeg(deg) {
    this.yaw += (deg * Math.PI) / 180;
    this.draw();
  }
}

function shadeColor(hex, factor) {
  const h = String(hex || '#cccccc').replace('#', '');
  const full = h.length === 3 ? h.split('').map((x) => x + x).join('') : h;
  const r = parseInt(full.slice(0, 2), 16) || 200;
  const g = parseInt(full.slice(2, 4), 16) || 200;
  const b = parseInt(full.slice(4, 6), 16) || 200;
  const f = Math.max(0.2, Math.min(1.4, factor));
  const clamp255 = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
  return `rgb(${clamp255(r)},${clamp255(g)},${clamp255(b)})`;
}
