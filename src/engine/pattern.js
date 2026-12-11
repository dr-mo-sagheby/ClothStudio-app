// موتور الگوسازی: از اندازه‌ها و انتخاب اجزا، الگوی مهندسی‌شده تولید می‌کند.
import {
  Path, pt, add, sub, mul, dist, lerp, mid, norm, len,
  cubicPoint, cubicLength, offsetClosed, bandPath, sectorPath, rectPath,
  clamp, round1,
} from './geometry.js';
import { itemById, byCategory } from '../data/library.js';

const TAU = Math.PI * 2;

// پارامترهای عددی یک جزء را با بازنویسی‌های کاربر ترکیب می‌کند
function mergeParams(item, state) {
  const out = {};
  const defs = item ? item.params || {} : {};
  for (const key of Object.keys(defs)) {
    const d = defs[key];
    out[key] = d && typeof d === 'object' && 'def' in d ? d.def : d;
  }
  const store = state.params && item ? state.params[item.id] : null;
  if (store) {
    for (const key of Object.keys(store)) {
      const d = defs[key];
      const v = Number(store[key]);
      if (!Number.isFinite(v)) continue;
      out[key] = d && typeof d === 'object' && 'min' in d ? clamp(v, d.min, d.max) : v;
    }
  }
  return out;
}

// جزء با پارامترهای عددی حل‌شده
function resolvedItem(item, state) {
  if (!item) return null;
  return { ...item, params: mergeParams(item, state) };
}

function mkPiece(o) {
  return {
    cutCount: 2, sa: 1.5, notches: [], labels: [], tags: [], role: o.id,
    ...o,
  };
}

function label(piece, text, x, y) {
  piece.labels.push({ text, x, y });
}

function grainLine(piece, x, yTop, yBottom) {
  piece.grain = { a: pt(x, yTop), b: pt(x, yBottom) };
}

// ---------- خط گردن ----------
function necklineTo(p, type, nw, depth) {
  switch (type) {
    case 'neck.v':
      p.lineTo(nw, 0);
      break;
    case 'neck.square':
      p.lineTo(Math.max(nw * 0.82, 0.5), depth);
      p.lineTo(nw, 0);
      break;
    case 'neck.boat':
      p.curveTo(nw * 0.3, depth * 0.45, nw * 0.7, 0.2, nw, 0);
      break;
    case 'neck.scoop':
      p.curveTo(nw * 0.15, depth * 0.9, nw * 0.55, depth * 0.55, nw, 0);
      break;
    case 'neck.heart':
      p.curveTo(nw * 0.02, depth * 0.5, nw * 0.3, depth * 0.15, nw * 0.48, depth * 0.35);
      p.curveTo(nw * 0.68, depth * 0.12, nw * 0.85, 0, nw, 0);
      break;
    case 'neck.asymmetric':
      p.curveTo(nw * 0.35, depth * 0.95, nw * 0.6, depth * 0.1, nw, 0);
      break;
    case 'neck.halter':
    case 'neck.offshoulder':
    case 'neck.keyhole':
      p.lineTo(nw, 0);
      break;
    case 'neck.high':
      p.curveTo(nw * 0.3, depth * 0.5 + 0.2, nw * 0.7, 0.15, nw, 0);
      break;
    default:
      p.curveTo(nw * 0.12, depth * 0.66, nw * 0.55, 0.15, nw, 0);
  }
}

function necklinePath(type, nw, depth) {
  const p = new Path();
  p.moveTo(0, depth);
  necklineTo(p, type, nw, depth);
  return p;
}

function armholeCurve(start, end, k = 1) {
  const dy = end.y - start.y;
  return {
    p0: start,
    c1: pt(start.x + 0.1, start.y + dy * 0.45 * k),
    c2: pt(end.x - dy * 0.24 * k, end.y - dy * 0.22 * k),
    p3: end,
  };
}

function armholeLength(c) {
  return cubicLength(c.p0, c.c1, c.c2, c.p3, 80);
}

// ---------- بالاتنه ----------
function draftBodice(M, E, sil, neckline, back, shoulder, opts = {}) {
  const qB = (M.bust + E.bust) / 4;
  const qW = (M.waist + E.waist) / 4;
  const fw = qB + 1;
  const bw = qB - 1;
  const nw = clamp(M.neck / 5 - 0.2 + (shoulder ? shoulder.pad * 0.15 : 0), 4, 12);
  const scye = M.scyeDepth + (sil ? sil.waistDrop * 0.2 : 0);
  const waistYB = M.backLength + (sil ? Math.min(4, sil.waistDrop * 0.5) : 0);
  const waistYF = M.frontLength + (sil ? Math.min(4, sil.waistDrop * 0.5) : 0);
  const shoulderDrop = shoulder ? clamp(4 + shoulder.drop * 0.35, 1, 9) : 4;
  const shoulderX = M.shoulder / 2 + 0.6 + (shoulder ? shoulder.width * 0.5 : 0);
  const excess = Math.max(0, qB - qW);

  const neckType = neckline ? neckline.pattern : 'neck.round';
  const neckDepthF = neckline
    ? clamp(neckline.depth * (opts.depthScale || 1), 0, scye * 0.85)
    : 7;
  const neckWidthF = neckline ? clamp(neckline.width || nw, 4, 14) : nw;
  const backDrop = back ? clamp(back.neckDrop, 0, 12) : 2;

  // ----- جلو -----
  const front = new Path();
  const index = opts.index || 0;
  const cfShift = opts.cfShift || 0;
  const depthCF = neckDepthF;
  front.moveTo(cfShift, depthCF);
  necklineTo(front, neckType, neckWidthF, depthCF);
  const S = pt(shoulderX, shoulderDrop);
  front.lineTo(S.x, S.y);
  const Pf = pt(fw, scye);
  const af = armholeCurve(S, Pf);
  front.curveTo(af.c1.x, af.c1.y, af.c2.x, af.c2.y, af.p3.x, af.p3.y);
  // ساسون کمر جلو و تطبیق طول درز پهلو با پشت
  const sideWaistFB = bw - excess * 0.5 - 0.4;
  const backSideLen = Math.hypot(sideWaistFB - bw, waistYB - scye) + (waistYB - scye) * 0.06;
  const dySide = waistYB - scye;
  let sideWaistF = fw - Math.sqrt(Math.max(0, backSideLen * backSideLen - dySide * dySide));
  sideWaistF = clamp(sideWaistF, fw * 0.45, fw);
  front.curveTo(fw - 0.5, scye + dySide * 0.55, sideWaistF + 0.3, waistYB - 3, sideWaistF, waistYB);
  // خط کمر جلو: از پهلو به سمت وسط جلو، کمی پایین‌تر
  const waistAt = (x) => waistYB + ((waistYF - waistYB) * (1 - clamp(x / Math.max(sideWaistF, 1), 0, 1)));
  const dartIntakeF = Math.min(Math.max(1.5, excess * 0.55), Math.max(2, sideWaistF * 0.45));
  const apexX = clamp(M.apexGap / 2 + (neckline ? neckline.offset || 0 : 0), 3, sideWaistF - 1);
  const dartX = apexX;
  const dartRight = Math.min(sideWaistF - 1, dartX + dartIntakeF / 2);
  const dartLeft = Math.max(0.5, dartX - dartIntakeF / 2);
  front.lineTo(dartRight, waistAt(dartRight));
  const dartLen = 11;
  front.lineTo(dartX, waistAt(dartX) - dartLen);
  front.lineTo(dartLeft, waistAt(dartLeft));
  front.lineTo(cfShift, waistAt(cfShift));
  front.lineTo(cfShift, depthCF);
  front.close();

  // ----- پشت -----
  const backPath = new Path();
  backPath.moveTo(0, backDrop);
  necklineTo(backPath, opts.backNeckType || 'neck.round', nw, backDrop);
  const Sb = pt(M.shoulder / 2 + 0.6 + (shoulder ? shoulder.width * 0.4 : 0), shoulderDrop + 0.4);
  backPath.lineTo(Sb.x, Sb.y);
  const Pb = pt(bw, scye);
  const ab = armholeCurve(Sb, Pb);
  backPath.curveTo(ab.c1.x, ab.c1.y, ab.c2.x, ab.c2.y, ab.p3.x, ab.p3.y);
  backPath.curveTo(bw - 0.5, scye + dySide * 0.55, sideWaistFB + 0.3, waistYB - 3, sideWaistFB, waistYB);
  const backDart = Math.min(Math.max(1.2, excess * 0.45), Math.max(2, sideWaistFB * 0.4));
  const backDartX = Math.max(1.5, sideWaistFB * 0.45);
  backPath.lineTo(backDartX + backDart / 2, waistYB);
  backPath.lineTo(backDartX, waistYB - 12);
  backPath.lineTo(backDartX - backDart / 2, waistYB);
  backPath.lineTo(0, waistYB);
  backPath.lineTo(0, backDrop);
  backPath.close();

  const frontNeckLen = necklinePath(neckType, neckWidthF, depthCF).length();
  const backNeckLen = necklinePath(opts.backNeckType || 'neck.round', nw, backDrop).length();
  const armF = armholeLength(af);
  const armB = armholeLength(ab);

  return {
    front, back: backPath, af, ab, S, Sb, Pf, Pb,
    nw, fw, bw, scye, waistYF, waistYB, sideWaistF, sideWaistFB,
    neckWidthF, neckDepthF, backDrop,
    frontNeckLen, backNeckLen, armF, armB,
    excess, dartX, dartIntakeF, shoulderX, shoulderDrop, index, cfShift,
  };
}

// ---------- آستین ----------
function capCurve(halfW, capH) {
  return {
    left: { p0: pt(0, capH), c1: pt(halfW * 0.02, capH * 0.55), c2: pt(halfW * 0.78, capH * 0.04), p3: pt(halfW, 0) },
  };
}

function capOneSideLength(halfW, capH) {
  const c = capCurve(halfW, capH).left;
  return cubicLength(c.p0, c.c1, c.c2, c.p3, 60);
}

function solveCapHeight(halfW, targetSideLen) {
  let lo = 0.5;
  let hi = Math.max(halfW * 2.2, targetSideLen);
  if (capOneSideLength(halfW, hi) < targetSideLen) return hi;
  for (let i = 0; i < 40; i += 1) {
    const midH = (lo + hi) / 2;
    if (capOneSideLength(halfW, midH) < targetSideLen) lo = midH;
    else hi = midH;
  }
  return (lo + hi) / 2;
}

function draftSleeve(M, E, sleeve, armholeTotal) {
  const p = sleeve && sleeve.params ? sleeve.params : {};
  const widthScale = p.widthScale || 1;
  const halfW = Math.max(4, ((M.bicep + E.sleeve) / 2) * widthScale);
  const lenFactor = clamp(p.length === undefined ? 0.62 : p.length, 0, 1.2);
  const sleeveLen = Math.max(2, M.armLength * lenFactor);
  const gather = p.capGather || 0;
  const capEase = 2.5 + gather * armholeTotal;
  const targetSide = (armholeTotal + capEase) / 2;
  const solved = solveCapHeight(halfW, targetSide);
  const capH = solved * clamp(p.capHeight === undefined ? 1 : p.capHeight, 0.4, 1.6);
  const wristHalf = Math.max(2, (M.wrist + E.cuff) / 2);
  const hemHalf = Math.max(1.5, wristHalf + (halfW - wristHalf) * (1 - Math.min(1, lenFactor)) + (p.hemFlare || 0) * halfW * 1.1);
  const c = capCurve(halfW, capH).left;
  const path = new Path();
  const L = pt(0, capH);
  const T = pt(halfW, 0);
  const R = pt(2 * halfW, capH);
  path.moveTo(L.x, L.y);
  path.curveTo(c.c1.x, c.c1.y, c.c2.x, c.c2.y, T.x, T.y);
  path.curveTo(2 * halfW - c.c2.x, c.c2.y, 2 * halfW - c.c1.x, c.c1.y, R.x, R.y);
  const hemR = pt(halfW + hemHalf, sleeveLen);
  const hemL = pt(halfW - hemHalf, sleeveLen);
  path.lineTo(hemR.x, hemR.y);
  path.lineTo(hemL.x, hemL.y);
  path.lineTo(L.x, L.y);
  path.close();
  const capLen = capOneSideLength(halfW, capH) * 2;
  const elbowY = sleeveLen * 0.55;
  return { path, halfW, capH, sleeveLen, hemHalf, capLen, hemLen: 2 * hemHalf, elbowY, L, T, R };
}

// ---------- یقه ----------
function draftCollar(collar, neckLength, M) {
  const p = collar.params || {};
  const pattern = collar.pattern || 'collar.flat';
  const stand = clamp(p.stand === undefined ? 3 : p.stand, 0.5, 8);
  const width = clamp(p.width === undefined ? 5 : p.width, 1.5, 14);
  const curve = p.curve || 0;
  const pieces = [];
  if (pattern === 'collar.flat') {
    const path = bandPath(neckLength, Math.max(2, width), -curve * 0.9, 28);
    pieces.push(mkPiece({
      id: 'collar', fa: 'یقه', en: 'Collar', role: 'collar', path,
      cutCount: 2, tags: ['یقه'],
    }));
  } else if (pattern === 'collar.stand') {
    const path = bandPath(neckLength, Math.max(2, stand * 2), -curve, 24);
    pieces.push(mkPiece({
      id: 'collar-stand', fa: 'یقه ایستاده (پایه)', en: 'Stand collar', role: 'collar', path,
      cutCount: 2, tags: ['یقه'],
    }));
  } else if (pattern === 'collar.rolled') {
    const standPath = bandPath(neckLength, Math.max(1.8, stand), -curve * 0.6, 24);
    pieces.push(mkPiece({
      id: 'collar-stand', fa: 'پایه یقه', en: 'Collar stand', role: 'collar',
      path: standPath, cutCount: 2, tags: ['یقه'],
    }));
    const fallPath = bandPath(neckLength + width * 0.8, Math.max(2, width + stand * 0.5), -curve, 28);
    pieces.push(mkPiece({
      id: 'collar-fall', fa: 'برگردان یقه', en: 'Collar fall', role: 'collar',
      path: fallPath, cutCount: 2, tags: ['یقه'],
    }));
  } else if (pattern === 'collar.shawl') {
    const path = bandPath(neckLength + width * 0.6, Math.max(3, width), -Math.abs(curve) - width * 0.7, 32);
    pieces.push(mkPiece({
      id: 'collar-shawl', fa: 'یقه شالی', en: 'Shawl collar', role: 'collar', path,
      cutCount: 2, tags: ['یقه'],
    }));
  } else if (pattern === 'collar.tie') {
    const path = bandPath(neckLength * 0.55, Math.max(2, width), 0, 8);
    pieces.push(mkPiece({
      id: 'collar-tie', fa: 'بند/پاپیون یقه', en: 'Collar tie', role: 'collar', path,
      cutCount: 2, tags: ['یقه'],
    }));
  } else if (pattern === 'collar.ruffle') {
    const path = bandPath(neckLength * 1.7, Math.max(3, width), -curve, 30);
    pieces.push(mkPiece({
      id: 'collar-ruffle', fa: 'یقه چین‌دار', en: 'Ruffle collar', role: 'collar', path,
      cutCount: 2, tags: ['یقه', 'چین'],
    }));
  } else {
    const path = bandPath(neckLength, Math.max(2, width), 0, 20);
    pieces.push(mkPiece({
      id: 'collar', fa: 'یقه', en: 'Collar', role: 'collar', path, cutCount: 2, tags: ['یقه'],
    }));
  }
  return pieces;
}

// ---------- سرآستین ----------
function draftCuff(cuff, sleeve, M) {
  const p = cuff.params || {};
  const height = clamp(p.height === undefined ? 4 : p.height, 1, 12);
  const fold = p.fold ? 2 : 1;
  const pattern = cuff.pattern || 'cuff.band';
  const hemLen = sleeve ? sleeve.hemLen : (M.wrist + 2);
  const length = Math.max(6, hemLen + (p.ease || 0) + 1.5);
  let path;
  if (pattern === 'cuff.shaped') {
    const shape = p.shape || 0.5;
    path = new Path();
    path.moveTo(0, height * shape);
    path.curveTo(length * 0.3, -height * shape * 0.3, length * 0.7, -height * shape * 0.3, length, height * shape);
    path.lineTo(length, height + height * shape);
    path.curveTo(length * 0.7, height + height * shape * 0.7, length * 0.3, height + height * shape * 0.7, 0, height + height * shape);
    path.close();
  } else {
    path = bandPath(length, Math.max(2, height * fold), 0, 12);
  }
  const piece = mkPiece({
    id: 'cuff', fa: 'سرآستین', en: 'Cuff', role: 'cuff', path,
    cutCount: 2, tags: ['سرآستین'],
  });
  if (pattern === 'cuff.elastic') piece.tags.push('کشی');
  return [piece];
}

// ---------- دامن ----------
function draftSkirt(M, E, skirt, sil) {
  const p = skirt.params || {};
  const flare = clamp(p.flare === undefined ? 1.6 : p.flare, 0.7, 3.2);
  const length = Math.max(20, M.skirtLength * clamp(p.length === undefined ? 0.85 : p.length, 0.25, 1.2));
  const waistHalf = (M.waist + E.waist) / 4;
  const hipDepth = clamp(M.backLength * 0.5, 14, 26);
  const hipHalf = (M.hip + E.hip) / 4;
  const panels = Math.max(1, Math.round(p.panels || 2));
  const pattern = skirt.pattern || 'skirt.aline';
  const pieces = [];

  if (pattern === 'skirt.circle') {
    const fullWaist = M.waist + E.waist;
    const r1 = Math.max(4, fullWaist / TAU) * (panels >= 2 ? 1 : 1.6);
    const r2 = r1 + length;
    const angle = TAU / Math.max(1, panels);
    const path = sectorPath(r1, r2, Math.PI - angle / 2, Math.PI + angle / 2, 80);
    pieces.push(mkPiece({
      id: 'skirt', fa: 'دامن کلوش', en: 'Circle skirt panel', role: 'skirt',
      path, cutCount: Math.max(2, panels), tags: ['دامن', 'کلوش'],
    }));
    return pieces;
  }

  if (pattern === 'skirt.panel' || pattern === 'skirt.pleated') {
    // یک ترک نماینده؛ تعداد برش در فهرست برش
    const panelWaist = (waistHalf * 2) / Math.max(2, panels);
    const panelHip = (hipHalf * 2) / Math.max(2, panels);
    const panelHem = panelHip * flare;
    const path = new Path();
    path.moveTo(0, 0);
    path.lineTo(panelWaist, 0);
    path.curveTo(panelWaist + 0.4, hipDepth * 0.5, panelHip + 0.6, hipDepth * 0.8, panelHip, hipDepth);
    path.lineTo(panelHem, length);
    path.lineTo(0, length);
    path.close();
    pieces.push(mkPiece({
      id: 'skirt', fa: 'ترک دامن', en: 'Skirt panel', role: 'skirt',
      path, cutCount: panels, tags: ['دامن', 'ترک'],
    }));
    return pieces;
  }

  if (pattern === 'skirt.tiered') {
    const top = mkPiece({
      id: 'skirt-top', fa: 'دامن طبقه اول', en: 'Skirt tier 1', role: 'skirt',
      path: (() => {
        const pa = new Path();
        pa.moveTo(0, 0);
        pa.lineTo(waistHalf, 0);
        pa.curveTo(waistHalf + 0.6, hipDepth * 0.5, hipHalf * 1.2, hipDepth, hipHalf * 1.25, hipDepth + 22);
        pa.lineTo(0, hipDepth + 22);
        pa.close();
        return pa;
      })(),
      cutCount: 2, tags: ['دامن', 'طبقه'],
    });
    const tier = mkPiece({
      id: 'skirt-tier', fa: 'طبقه دوم (چین‌دار)', en: 'Skirt tier 2', role: 'skirt',
      path: rectPath((hipHalf * 2.6), 30),
      cutCount: 1, tags: ['دامن', 'طبقه', 'چین'],
    });
    return [top, tier];
  }

  const hemHalf = Math.max(4, waistHalf * flare);
  const path = new Path();
  path.moveTo(0, 0);
  path.lineTo(waistHalf, 0);
  path.curveTo(waistHalf + 0.5, hipDepth * 0.55, hipHalf, hipDepth * 0.8, Math.max(hipHalf, waistHalf), hipDepth);
  if (pattern === 'skirt.mermaid') {
    path.lineTo(Math.max(hipHalf, waistHalf), hipDepth + (length - hipDepth) * 0.55);
    path.lineTo(hemHalf, length);
  } else if (pattern === 'skirt.pencil') {
    path.lineTo(waistHalf * 0.94, length);
  } else {
    path.curveTo(Math.max(hipHalf, waistHalf) + 1, hipDepth + (length - hipDepth) * 0.4, hemHalf - 2, length * 0.85, hemHalf, length);
  }
  path.lineTo(0, length);
  path.close();
  pieces.push(mkPiece({
    id: 'skirt', fa: pattern === 'skirt.pencil' ? 'دامن مدادی' : 'دامن', en: 'Skirt', role: 'skirt',
    path, cutCount: 2, tags: ['دامن'],
  }));
  if (p.slit) {
    pieces.push(mkPiece({
      id: 'skirt-slit-facing', fa: 'سجاف چاک', en: 'Vent facing', role: 'facing',
      path: rectPath(4, Math.min(p.slit + 4, length)), cutCount: 2, tags: ['چاک'],
    }));
  }
  return pieces;
}

// ---------- شلوار ----------
function draftPants(M, E, pants, isShorts) {
  const p = pants.params || {};
  const lengthFactor = clamp(p.length === undefined ? 1 : p.length, 0.25, 1.2);
  const totalLen = isShorts ? Math.max(12, M.inseam * lengthFactor) : Math.max(40, (M.pantsLength || M.inseam + 20) * lengthFactor);
  const flare = clamp(p.flare === undefined ? 1 : p.flare, 0.6, 2);
  const riseAdj = p.rise || 0;
  const waistHalf = (M.waist + E.waist) / 4;
  const hipHalf = (M.hip + E.hip) / 4;
  const crotchDepth = clamp(M.backLength * 0.62 + riseAdj, 14, 34);
  const crotchExt = Math.max(3, (M.hip + E.hip) / 16);
  const hemW = Math.max(6, ((M.knee + E.cuff) / 2) * flare * 0.9);
  const hemIn = Math.max(0.5, crotchExt * 0.85);
  const sideHem = hemIn + hemW;

  const path = new Path();
  path.moveTo(0, 0);
  path.lineTo(waistHalf, 0);
  path.curveTo(waistHalf + 0.6, crotchDepth * 0.5, hipHalf + 0.4, crotchDepth * 0.8, hipHalf, crotchDepth);
  path.curveTo(hipHalf + 0.6, crotchDepth + (totalLen - crotchDepth) * 0.35, sideHem - 0.5, totalLen - 6, sideHem, totalLen);
  path.lineTo(hemIn, totalLen);
  path.lineTo(crotchExt + 0.6, crotchDepth + 3);
  path.curveTo(crotchExt * 0.4, crotchDepth * 0.85, 0.4, crotchDepth * 0.6, 0, crotchDepth * 0.45);
  path.lineTo(0, 0);
  path.close();

  const backPath = new Path();
  const waistHalfB = waistHalf + 0.6;
  const hipHalfB = hipHalf + 0.8;
  backPath.moveTo(0, 0);
  backPath.lineTo(waistHalfB, 0);
  backPath.curveTo(waistHalfB + 0.7, crotchDepth * 0.5, hipHalfB + 0.4, crotchDepth * 0.8, hipHalfB, crotchDepth + 1.5);
  backPath.curveTo(hipHalfB + 0.8, crotchDepth + (totalLen - crotchDepth) * 0.35, sideHem + 1.2, totalLen - 6, sideHem + 1.2, totalLen);
  backPath.lineTo(hemIn, totalLen);
  backPath.lineTo(crotchExt * 1.55 + 1, crotchDepth + 2);
  backPath.curveTo(crotchExt * 0.5, crotchDepth * 0.8, 0.4, crotchDepth * 0.55, 0, crotchDepth * 0.35);
  backPath.lineTo(0, 0);
  backPath.close();

  const front = mkPiece({
    id: 'pants-front', fa: isShorts ? 'جلوی شلوارک' : 'جلوی شلوار', en: 'Front leg', role: 'pants',
    path, cutCount: 2, tags: ['پایین‌تنه'],
  });
  const backLeg = mkPiece({
    id: 'pants-back', fa: isShorts ? 'پشت شلوارک' : 'پشت شلوار', en: 'Back leg', role: 'pants',
    path: backPath, cutCount: 2, tags: ['پایین‌تنه'],
  });
  const extra = [];
  if (isShorts) {
    // سجاف دمپا
    extra.push(mkPiece({
      id: 'shorts-hem', fa: 'سجاف دمپا', en: 'Hem facing', role: 'facing',
      path: rectPath(hemW, 4), cutCount: 2, tags: ['سجاف'],
    }));
  }
  return [front, backLeg, ...extra];
}

// ---------- جیب ----------
function draftPocket(pocket, frontWidth) {
  const p = pocket.params || {};
  const w = clamp(p.width === undefined ? 12 : p.width, 5, 26);
  const h = clamp(p.height === undefined ? 14 : p.height, 5, 30);
  const pattern = pocket.pattern || 'pocket.patch';
  let path;
  if (pattern === 'pocket.inseam') {
    path = new Path();
    const height = Math.max(10, h + 4);
    path.moveTo(0, 0);
    path.lineTo(w, 0);
    path.curveTo(w - 1, height * 0.5, w + 1, height * 0.8, w * 0.4, height);
    path.curveTo(w * 0.2, height + 2, 0, height * 0.7, 0, height * 0.4);
    path.close();
  } else if (pattern === 'pocket.welt') {
    path = rectPath(w, Math.max(2, (p.height || 2) + 1));
  } else if (pattern === 'pocket.curved') {
    path = new Path();
    path.moveTo(0, 0);
    path.lineTo(w, 0);
    path.curveTo(w - 1, h * 0.7, w * 0.6, h, w * 0.1, h);
    path.curveTo(0, h * 0.6, 0, h * 0.3, 0, 0);
    path.close();
  } else if (pattern === 'pocket.hidden') {
    path = rectPath(w, h);
  } else {
    path = rectPath(w, h, Math.min(2, w * 0.15));
  }
  return mkPiece({
    id: 'pocket', fa: pocket.fa, en: pocket.en, role: 'pocket', path,
    cutCount: 2, tags: ['جیب'],
  });
}

// ---------- پلاکت و سجاف ----------
function draftPlacket(front, neck, M, E) {
  const width = Math.max(2, (front && front.params.placket) || 3);
  const length = Math.max(10, M.frontLength * 0.9);
  return mkPiece({
    id: 'placket', fa: 'پلاکت و جادکمه', en: 'Placket', role: 'closure',
    path: rectPath(width * 2, length), cutCount: 2, tags: ['بسته‌شدن'],
  });
}

function draftFacing(neckLength, M, facing) {
  const width = Math.max(1.5, (facing && facing.params.width) || 3);
  const length = Math.max(12, neckLength * 1.1 + 6);
  return mkPiece({
    id: 'facing', fa: 'سجاف', en: 'Facing', role: 'facing',
    path: bandPath(length, width, -2, 26), cutCount: 2, tags: ['سجاف'],
  });
}

// ---------- کمربند ----------
function draftBelt(belt, M, E) {
  const p = belt.params || {};
  const width = clamp(p.width === undefined ? 4 : p.width, 1, 12);
  const length = M.waist + E.waist + 6;
  return mkPiece({
    id: 'belt', fa: 'کمربند', en: 'Waist belt', role: 'belt',
    path: rectPath(length, width), cutCount: 1, tags: ['کمربند'],
  });
}

// ---------- هود ----------
function draftHood(hood, M) {
  const p = hood.params || {};
  const h = clamp(p.height === undefined ? 30 : p.height, 15, 45);
  const d = clamp(p.depth === undefined ? 16 : p.depth, 5, 30);
  const w = clamp(p.width === undefined ? 24 : p.width, 15, 40);
  const side = new Path();
  side.moveTo(0, 0);
  side.curveTo(w * 0.5, -h * 0.1, w, h * 0.25, w, h * 0.55);
  side.curveTo(w, h * 0.75, w * 0.7, h, w * 0.4, h);
  side.lineTo(0, h);
  side.close();
  return [
    mkPiece({
      id: 'hood-side', fa: 'پهلوی هود', en: 'Hood side', role: 'hood',
      path: side, cutCount: 2, tags: ['هود'],
    }),
    mkPiece({
      id: 'hood-center', fa: 'وسط هود', en: 'Hood centre', role: 'hood',
      path: bandPath(d * 2, h * 0.9, -3, 22), cutCount: 1, tags: ['هود'], sa: 1,
    }),
  ];
}

// ---------- لایه‌های داخلی ----------
function draftLining(basePieces, lining) {
  const p = lining.params || {};
  const coverage = clamp(p.coverage === undefined ? 1 : p.coverage, 0.2, 1);
  const out = [];
  for (const piece of basePieces) {
    if (piece.role !== 'bodice' && piece.role !== 'skirt' && piece.role !== 'pants') continue;
    const copy = mkPiece({
      ...piece,
      id: `${piece.id}-lining`,
      fa: `آستر ${piece.fa}`,
      en: `Lining ${piece.en}`,
      role: 'lining',
      path: piece.path.clone(),
      cutCount: piece.cutCount,
      sa: 1,
      tags: ['آستر'],
    });
    out.push(copy);
  }
  return out;
}

export function draft(state) {
  const M = state.body;
  const E = state.ease;
  const D = state.design;
  const get = (key) => resolvedItem(D[key] ? itemById(D[key]) : null, state);

  const garment = get('garment') || resolvedItem(byCategory('garment')[0], state);
  const sil = get('silhouette');
  const neckline = get('neckline');
  const collar = get('collar');
  const shoulder = get('shoulder');
  const sleeve = get('sleeve');
  const cuff = get('cuff');
  const front = get('front');
  const back = get('back');
  const waist = get('waist');
  const bottom = get('bottom');
  const closure = get('closure');
  const facing = get('facing');
  const hood = get('hood');
  const lining = get('lining');
  const belt = get('belt');
  const traditional = get('traditional');
  const pocketIds = Array.isArray(D.pockets) ? D.pockets : [];

  const silParams = mergeParams(sil, state);
  const garmentParams = mergeParams(garment, state);
  const lengthFactor = clamp((garmentParams.length || 1) * (silParams.length || 1), 0.4, 1.7);

  const pieces = [];
  const metrics = {};
  const notes = [];

  const hasTop = garment.top !== false;
  let bottomKind = bottom ? (bottom.bottomKind || 'skirt') : (garment.bottomKind || null);
  if (hasTop && !bottomKind && lengthFactor > 1.15) {
    bottomKind = 'skirt';
    notes.push('برای قد بلندتر، قطعه پایین‌تنه (دامن) به طرح اضافه شد.');
  }

  const bodice = (hasTop || traditional)
    ? draftBodice(M, E, { ...silParams, waistDrop: silParams.waistDrop || 0 },
      mergeParams(neckline, state), mergeParams(back, state), mergeParams(shoulder, state),
      { backNeckType: back ? back.pattern.replace('back.', 'neck.') : 'neck.round', depthScale: lengthFactor })
    : null;

  if (bodice && hasTop) {
    pieces.push(mkPiece({
      id: 'bodice-front', fa: 'جلوی بالاتنه', en: 'Bodice front', role: 'bodice',
      path: bodice.front, cutCount: 1, tags: ['بالاتنه'],
    }));
    pieces.push(mkPiece({
      id: 'bodice-back', fa: 'پشت بالاتنه', en: 'Bodice back', role: 'bodice',
      path: bodice.back, cutCount: 1, tags: ['بالاتنه'],
    }));
    metrics.frontNeckLen = bodice.frontNeckLen;
    metrics.backNeckLen = bodice.backNeckLen;
    metrics.armholeFront = bodice.armF;
    metrics.armholeBack = bodice.armB;
    metrics.armholeTotal = bodice.armF + bodice.armB;
    metrics.waistFront = bodice.sideWaistF * 2;
    metrics.waistBack = bodice.sideWaistFB * 2;
  }

  if (bottomKind === 'skirt') {
    const skirtItem = bottom || resolvedItem(byCategory('skirt')[0], state);
    const skirtPieces = draftSkirt(M, E, skirtItem, silParams);
    pieces.push(...skirtPieces);
    notes.push('دامن و بالاتنه جدا برش می‌خورند و در خط کمر به هم متصل می‌شوند.');
  }

  if (bottomKind === 'pants' || bottomKind === 'shorts') {
    const isShorts = bottomKind === 'shorts';
    const item = bottom || resolvedItem(byCategory(isShorts ? 'shorts' : 'pants')[0], state);
    const legs = draftPants(M, E, item, isShorts);
    pieces.push(...legs);
    notes.push('شلوار از بلوک پایه با درز فاق و تطبیق طول درز پهلو ساخته شد.');
  }

  // آستین
  if (sleeve && sleeve.pattern !== 'sleeve.sleeveless' && sleeve.params.length > 0.03
    && (hasTop || traditional)) {
    const armhole = (metrics.armholeTotal) || (M.armLength * 0.75);
    const sl = draftSleeve(M, E, sleeve, armhole);
    const piece = mkPiece({
      id: 'sleeve', fa: sleeve.fa, en: sleeve.en, role: 'sleeve',
      path: sl.path, cutCount: 2, tags: ['آستین'],
    });
    pieces.push(piece);
    metrics.sleeveCapLen = sl.capLen;
    metrics.sleeveHem = sl.hemLen;
    metrics.sleeveLen = sl.sleeveLen;
    if (sleeve.level === 'approx') {
      notes.push(`${sleeve.fa}: اتصال رگلان/کیمونو نیاز به تنظیم دستی منحنی حلقه دارد.`);
    }
    if (cuff) {
      pieces.push(...draftCuff(cuff, sl, M));
      metrics.cuffLen = Math.max(6, sl.hemLen + ((cuff.params.ease) || 0) + 1.5);
    }
  } else if (sleeve && sleeve.pattern === 'sleeve.sleeveless') {
    const arm = Math.max(1, M.armholeDepth || M.scyeDepth * 0.15);
    pieces.push(mkPiece({
      id: 'armhole-facing', fa: 'سجاف حلقه آستین', en: 'Armhole facing', role: 'facing',
      path: bandPath(metrics.armholeTotal || arm * 8, 3, -2, 26), cutCount: 2, tags: ['سجاف'],
    }));
  } else if (hasTop && sleeve && sleeve.pattern !== 'sleeve.sleeveless') {
    notes.push('بدون آستین: حلقه آستین با سجاف تقویت شد.');
  }

  // یقه
  if (collar && (hasTop || traditional)) {
    const neckLength = (metrics.frontNeckLen || 0) + (metrics.backNeckLen || 0)
      || (M.neck * 1.1);
    pieces.push(...draftCollar(collar, neckLength, M));
    metrics.neckLength = neckLength;
    if (collar.pattern === 'collar.hooded' && !hood) {
      pieces.push(...draftHood({ params: {} }, M));
    }
  }

  // جیب‌ها
  for (const pid of pocketIds) {
    const pocket = resolvedItem(itemById(pid), state);
    if (pocket) pieces.push(draftPocket(pocket, bodice ? bodice.fw : 20));
  }

  // بسته‌شدن
  if (closure && closure.pattern !== 'closure.none') {
    const placket = draftPlacket(front, neckline, M, E);
    pieces.push(placket);
    notes.push(`بسته‌شدن: ${closure.fa} — پلاکت ${round1(closure.params.length)} سانتی‌متر.`);
  }

  // سجاف
  if (facing) {
    const neckLength = (metrics.frontNeckLen || 0) + (metrics.backNeckLen || 0) || M.neck * 1.1;
    pieces.push(draftFacing(neckLength, M, facing));
  }

  if (hood) pieces.push(...draftHood(resolvedItem(hood, state), M));
  if (belt) pieces.push(draftBelt(resolvedItem(belt, state), M, E));

  // آستر
  if (lining) {
    const lin = draftLining(pieces.filter((x) => x.role === 'bodice' || x.role === 'skirt' || x.role === 'pants'), lining);
    pieces.push(...lin);
  }

  // پوشاک سنتی: لباس بلند یک‌تکه با آستین گشاد
  if (traditional && hasTop) {
    const t = mergeParams(traditional, state);
    const totalLen = M.height * 0.55 * clamp(t.length || 1, 0.5, 1.3);
    const hemHalf = ((M.hip + E.hip) / 4) * clamp(t.flare || 1.2, 0.8, 2.5);
    const robe = new Path();
    robe.moveTo(-t.sleeveWidth * 4, 0);
    robe.lineTo(bodice ? bodice.nw * 3 : 6, -2);
    robe.lineTo(0, 4);
    robe.lineTo(bodice ? bodice.fw : 24, 0);
    robe.lineTo((bodice ? bodice.fw : 24) + hemHalf * 0.4, totalLen);
    robe.lineTo(0, totalLen);
    robe.close();
    pieces.push(mkPiece({
      id: 'traditional-robe', fa: 'بالاتنه سنتی', en: 'Traditional robe body', role: 'bodice',
      path: robe, cutCount: 2, tags: ['سنتی'],
    }));
    notes.push('الگوی سنتی بر پایه قالب راسته با آستین یک‌تکه رسم شد.');
  }

  // افزودن جای دوخت، برچسب، راستای پارچه و نشانه‌های تطبیق
  for (const piece of pieces) {
    const bb = piece.path.bounds();
    if (!piece.sa && piece.sa !== 0) piece.sa = 1.5;
    piece.bounds = bb;
    if (!piece.grain) {
      const top = bb.minY + bb.height * 0.2;
      const bottom = bb.maxY - bb.height * 0.2;
      piece.grain = { a: pt(bb.cx, top), b: pt(bb.cx, bottom) };
    }
    if (!piece.labels.length) {
      label(piece, `${piece.fa}`, bb.cx, bb.cy);
      label(piece, `برش: ${piece.cutCount}`, bb.cx, bb.cy + 4);
      label(piece, `جای دوخت: ${piece.sa}`, bb.cx, bb.cy + 8);
    }
    if (!piece.notches.length && piece.path.length() > 10) {
      const pts = piece.path.sample(2);
      const n = pts.length;
      piece.notches.push({ x: pts[0].x, y: pts[0].y, angle: 0 });
      if (n > 6) piece.notches.push({ x: pts[Math.floor(n * 0.5)].x, y: pts[Math.floor(n * 0.5)].y, angle: 0 });
    }
    if (!piece.seams) piece.seams = [];
  }

  // درزهای تطبیق برای سیستم سازگاری
  const bodyPieces = pieces.filter((p2) => p2.role === 'bodice' || p2.role === 'skirt' || p2.role === 'pants');
  for (const piece of bodyPieces) {
    const bb = piece.path.bounds();
    piece.seams.push({ name: 'پهلو', length: round1(bb.height * 0.9) });
    piece.seams.push({ name: 'کمر', length: round1(bb.width) });
  }

  metrics.pieceCount = pieces.length;
  metrics.lengthFactor = lengthFactor;

  return { pieces, metrics, notes, design: { hasTop, bottomKind } };
}
