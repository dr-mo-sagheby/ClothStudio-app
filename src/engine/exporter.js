// خروجی‌گیری: SVG مقیاس واقعی، چاپ تکه‌تکه A4، DXF و فایل پروژه
import { offsetClosed, Path } from './geometry.js';

const cmToMm = (v) => v * 10;

function fmt(v) {
  return Math.round(v * 100) / 100;
}

// مسیر قطعه با جای دوخت در مختصات میلی‌متر
export function piecePathsMm(piece, opts = {}) {
  const bb = piece.bounds || piece.path.bounds();
  const withSa = opts.seamAllowance !== false;
  const saPath = withSa ? offsetClosed(piece.path, piece.sa || 1.5) : null;
  const toMm = (p) => ({ x: (p.x - bb.minX) * 10, y: (p.y - bb.minY) * 10 });
  const cut = piece.path.map(toMm);
  const outer = saPath ? saPath.map(toMm) : null;
  return { cut, outer, bb, widthMm: cmToMm(bb.width + (withSa ? (piece.sa || 1.5) * 2 : 0)), heightMm: cmToMm(bb.height + (withSa ? (piece.sa || 1.5) * 2 : 0)) };
}

function grainMarkup(piece, bb, dx = 0, dy = 0) {
  if (!piece.grain) return '';
  const a = piece.grain.a;
  const b = piece.grain.b;
  const x1 = fmt((a.x - bb.minX) * 10 + dx);
  const y1 = fmt((a.y - bb.minY) * 10 + dy);
  const x2 = fmt((b.x - bb.minX) * 10 + dx);
  const y2 = fmt((b.y - bb.minY) * 10 + dy);
  return `<g stroke="#c0392b" stroke-width="1" fill="none">
    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>
    <path d="M${x1 - 4} ${y1 + 7} L${x1} ${y1} L${x1 + 4} ${y1 + 7}"/>
    <path d="M${x2 - 4} ${y2 - 7} L${x2} ${y2} L${x2 + 4} ${y2 - 7}"/>
  </g>`;
}

function notchMarkup(piece, bb, dx = 0, dy = 0) {
  return (piece.notches || []).map((n) => {
    const x = fmt((n.x - bb.minX) * 10 + dx);
    const y = fmt((n.y - bb.minY) * 10 + dy);
    return `<line x1="${x}" y1="${y - 5}" x2="${x}" y2="${y + 5}" stroke="#2f6f4f" stroke-width="1.2"/>`;
  }).join('');
}

function labelMarkup(piece, bb, dx = 0, dy = 0) {
  return (piece.labels || []).map((l, i) => {
    const x = fmt((l.x - bb.minX) * 10 + dx);
    const y = fmt((l.y - bb.minY) * 10 + dy + i * 42);
    return `<text x="${x}" y="${y}" text-anchor="middle" font-size="26" font-family="Tahoma, sans-serif" fill="#222">${escapeXml(l.text)}</text>`;
  }).join('');
}

function escapeXml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// برگه الگو: همه قطعات با جای دوخت، راستای پارچه، نشانه‌ها و برچسب
export function buildSheetSVG(pieces, opts = {}) {
  const gap = 40;
  const margin = 60;
  const items = pieces.map((piece) => {
    const info = piecePathsMm(piece, opts);
    return { piece, info };
  });
  const columns = Math.max(1, Math.min(3, Math.ceil(Math.sqrt(items.length))));
  const colWidths = new Array(columns).fill(0);
  items.forEach((it, i) => {
    const c = i % columns;
    colWidths[c] = Math.max(colWidths[c], it.info.widthMm + gap);
  });
  const totalWidth = margin * 2 + colWidths.reduce((a, b) => a + b, 0);
  const rows = Math.ceil(items.length / columns);
  const rowHeights = new Array(rows).fill(0);
  items.forEach((it, i) => {
    const r = Math.floor(i / columns);
    rowHeights[r] = Math.max(rowHeights[r], it.info.heightMm + gap);
  });
  const totalHeight = margin * 2 + 140 + rowHeights.reduce((a, b) => a + b, 0);
  const sheetW = cmToMm(opts.sheetWidthCm || 150);
  const width = Math.max(totalWidth, sheetW);
  let body = '';
  let y = margin + 120;
  for (let r = 0; r < rows; r += 1) {
    let x = margin;
    for (let c = 0; c < columns; c += 1) {
      const idx = r * columns + c;
      if (idx >= items.length) break;
      const { piece, info } = items[idx];
      const dx = x + (colWidths[c] - gap - info.widthMm) / 2;
      const dy = y;
      body += `<g transform="translate(${fmt(dx)} ${fmt(dy)})">
        <path d="${info.cut.toD(2)}" fill="#fbfbf7" stroke="#1b1b1b" stroke-width="1.4"/>
        ${info.outer ? `<path d="${info.outer.toD(2)}" fill="none" stroke="#999" stroke-width="0.8" stroke-dasharray="6 4"/>` : ''}
        ${notchMarkup(piece, info.bb)}
        ${grainMarkup(piece, info.bb)}
        ${labelMarkup(piece, info.bb)}
        <text x="${fmt(dx * 0)}" y="${fmt(info.heightMm + 34)}" font-size="22" font-family="Tahoma, sans-serif" fill="#444">${escapeXml(piece.fa)} — برش ${piece.cutCount} — جای دوخت ${piece.sa || 1.5}</text>
      </g>`;
      x += colWidths[c];
    }
    y += rowHeights[r];
  }

  const title = opts.title || 'برگه الگوی لباس';
  const header = `<g font-family="Tahoma, sans-serif" fill="#111">
    <text x="${margin}" y="72" font-size="44" font-weight="bold">${escapeXml(title)}</text>
    <text x="${margin}" y="112" font-size="24">اندازه: ${escapeXml(opts.size || 'M')} — مقیاس ۱:۱ (اینچ چاپ: میلی‌متر)</text>
    <text x="${width - margin - 420}" y="72" font-size="20">تاریخ: ${escapeXml(opts.date || new Date().toLocaleDateString('fa-IR'))}</text>
    <text x="${width - margin - 420}" y="102" font-size="20">تعداد قطعات: ${pieces.length}</text>
  </g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${fmt(width)}mm" height="${fmt(totalHeight)}mm" viewBox="0 0 ${fmt(width)} ${fmt(totalHeight)}">
    <rect x="0" y="0" width="100%" height="100%" fill="#ffffff"/>
    ${header}
    ${body}
    <g font-family="Tahoma, sans-serif" font-size="18" fill="#555">
      <text x="${margin}" y="${fmt(totalHeight - 24)}">خط ممتد: خط برش (شامل جای دوخت) — خط‌چین: خط دوخت — خط قرمز: راستای تار پارچه</text>
    </g>
  </svg>`;
}

// چاپ تکه‌تکه در مقیاس واقعی روی A4
export function buildPrintHTML(pieces, opts = {}) {
  const pageW = 210;
  const pageH = 297;
  const marginMm = 10;
  const usableW = pageW - marginMm * 2;
  const usableH = pageH - marginMm * 2 - 14;
  const pages = [];

  for (const piece of pieces) {
    const info = piecePathsMm(piece, opts);
    const tilesX = Math.max(1, Math.ceil(info.widthMm / usableW));
    const tilesY = Math.max(1, Math.ceil(info.heightMm / usableH));
    for (let ty = 0; ty < tilesY; ty += 1) {
      for (let tx = 0; tx < tilesX; tx += 1) {
        const inner = `<svg width="${usableW}mm" height="${usableH}mm" viewBox="0 0 ${usableW} ${usableH}">
          <g transform="translate(${-tx * usableW} ${-ty * usableH})">
            <path d="${info.cut.toD(2)}" fill="none" stroke="#111" stroke-width="0.9"/>
            ${info.outer ? `<path d="${info.outer.toD(2)}" fill="none" stroke="#888" stroke-width="0.4" stroke-dasharray="3 2"/>` : ''}
            ${notchMarkup(piece, info.bb)}
            ${grainMarkup(piece, info.bb)}
          </g>
          <g stroke="#333" stroke-width="0.4" fill="none">
            <line x1="0" y1="6" x2="0" y2="16"/><line x1="6" y1="0" x2="16" y2="0"/>
            <line x1="${usableW}" y1="6" x2="${usableW}" y2="16"/><line x1="${usableW - 16}" y1="0" x2="${usableW - 6}" y2="0"/>
          </g>
          <text x="4" y="${usableH - 4}" font-size="6" font-family="Tahoma, sans-serif">${escapeXml(piece.fa)} — ستون ${tx + 1} از ${tilesX} — ردیف ${ty + 1} از ${tilesY} — ۱:۱</text>
        </svg>`;
        pages.push({ piece: piece.fa, tx, ty, tilesX, tilesY, inner });
      }
    }
  }

  const body = pages.map((p, i) => `<section class="page">
      ${p.inner}
      <div class="footer">${escapeXml(p.piece)} — صفحه ${i + 1} از ${pages.length}</div>
    </section>`).join('');

  return `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8">
    <title>${escapeXml(opts.title || 'چاپ الگو ۱:۱')}</title>
    <style>
      @page { size: A4; margin: 0; }
      body { margin: 0; font-family: Tahoma, sans-serif; background: #fff; }
      .page { width: 210mm; height: 297mm; padding: ${marginMm}mm; box-sizing: border-box;
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        page-break-after: always; break-after: page; }
      .page:last-child { page-break-after: auto; }
      .footer { font-size: 8pt; color: #444; margin-top: 3mm; }
      @media screen { body { background: #eee; } .page { background: #fff; margin: 4mm auto; box-shadow: 0 0 4px #bbb; } }
    </style></head><body>${body}</body></html>`;
}

// خروجی DXF (R12) با خطوط ساده — قابل باز شدن در AutoCAD و نرم‌افزارهای الگو
export function buildDXF(pieces, opts = {}) {
  const lines = [];
  const push = (...v) => lines.push(...v);
  push('0', 'SECTION', '2', 'HEADER', '9', '$INSUNITS', '70', '4', '0', 'ENDSEC');
  push('0', 'SECTION', '2', 'ENTITIES');
  for (const piece of pieces) {
    const info = piecePathsMm(piece, opts);
    const pts = info.cut.sample(1.5);
    for (let i = 1; i < pts.length; i += 1) {
      const a = pts[i - 1];
      const b = pts[i];
      push('0', 'LINE', '8', 'PATTERN',
        '10', String(fmt(a.x)), '20', String(fmt(-a.y)), '30', '0',
        '11', String(fmt(b.x)), '21', String(fmt(-b.y)), '31', '0');
    }
    if (opts.seamAllowance !== false && info.outer) {
      const os = info.outer.sample(1.5);
      for (let i = 1; i < os.length; i += 1) {
        const a = os[i - 1];
        const b = os[i];
        push('0', 'LINE', '8', 'SEAM_ALLOWANCE',
          '10', String(fmt(a.x)), '20', String(fmt(-a.y)), '30', '0',
          '11', String(fmt(b.x)), '21', String(fmt(-b.y)), '31', '0');
      }
    }
  }
  push('0', 'ENDSEC', '0', 'EOF');
  return lines.join('\n');
}

export function buildProjectJSON(state, drafted) {
  return JSON.stringify({
    app: 'ClothStudio',
    version: 1,
    savedAt: new Date().toISOString(),
    state,
    metrics: drafted ? drafted.metrics : {},
    pieces: drafted ? drafted.pieces.map((p) => ({
      id: p.id, fa: p.fa, en: p.en, role: p.role, cutCount: p.cutCount, sa: p.sa,
      path: p.path.toD(2),
    })) : [],
  }, null, 2);
}

export function download(name, content, type = 'text/plain') {
  const blob = new Blob([content], { type: `${type};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function svgDims(svg) {
  const m = /width="([\d.]+)mm"/.exec(svg);
  return m ? Number(m[1]) : 0;
}

export function previewSheet(pieces, opts) {
  const svg = buildSheetSVG(pieces, opts);
  return svg;
}

export function pathFromD(d) {
  // برای بارگذاری پروژه: فقط مسیرهای ساده L/M/Z
  const p = new Path();
  const tokens = String(d).replace(/,/g, ' ').trim().split(/\s+/);
  let i = 0;
  while (i < tokens.length) {
    const cmd = tokens[i];
    const n = (k) => Number(tokens[i + k]);
    if (cmd === 'M') { p.moveTo(n(1), n(2)); i += 3; }
    else if (cmd === 'L') { p.lineTo(n(1), n(2)); i += 3; }
    else if (cmd === 'C') { p.curveTo(n(1), n(2), n(3), n(4), n(5), n(6)); i += 7; }
    else if (cmd === 'Z') { p.close(); i += 1; }
    else i += 1;
  }
  return p;
}
