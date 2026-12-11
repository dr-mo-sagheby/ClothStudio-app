// موتور چیدمان و بهینه‌سازی برش پارچه
// قطعات را با احتساب جای دوخت روی عرض پارچه می‌چیند و مصرف و پرت را حساب می‌کند.

export function nest(pieces, opts = {}) {
  const fabricWidth = Number(opts.fabricWidth || 150);
  const margin = Number(opts.margin !== undefined ? opts.margin : 2);
  const gap = Number(opts.gap !== undefined ? opts.gap : 1);
  const allowRotate = opts.allowRotate !== false;
  const layers = Math.max(1, Number(opts.layers || 1));
  const usable = fabricWidth - margin * 2;

  const items = [];
  let area = 0;
  for (const piece of pieces) {
    const bb = piece.bounds || (piece.path ? piece.path.bounds() : { width: 0, height: 0 });
    const sa = piece.sa || 0;
    const count = Math.max(1, piece.cutCount || 1);
    const w = bb.width + sa * 2;
    const h = bb.height + sa * 2;
    for (let i = 0; i < count; i += 1) {
      items.push({ piece, key: `${piece.id}-${i}`, w, h, bb, index: i });
      area += w * h;
    }
  }

  items.sort((a, b) => b.h - a.h || b.w - a.w);

  const placements = [];
  let x = margin;
  let y = margin;
  let rowHeight = 0;
  let rotatedCount = 0;
  const overflow = [];

  for (const item of items) {
    let w = item.w;
    let h = item.h;
    let rotated = false;

    if (w > usable) {
      if (allowRotate && h <= usable) {
        [w, h] = [h, w];
        rotated = true;
        rotatedCount += 1;
      } else {
        overflow.push(item);
        continue;
      }
    }

    if (x + w > fabricWidth - margin && x > margin) {
      y += rowHeight + gap;
      x = margin;
      rowHeight = 0;
    }

    placements.push({
      piece: item.piece, key: item.key, index: item.index,
      x, y, w, h, rotated,
      // مختصات محلی قطعه برای رسم: جای دوخت حذف شده
      offsetX: x + (item.piece.sa || 0),
      offsetY: y + (item.piece.sa || 0),
    });
    x += w + gap;
    rowHeight = Math.max(rowHeight, h);
  }

  const usedLength = y + rowHeight + margin;
  const fabricArea = fabricWidth * usedLength;
  const efficiency = fabricArea > 0 ? area / fabricArea : 0;
  const consumptionPerLayer = usedLength / 100;
  const totalConsumption = consumptionPerLayer * layers;

  return {
    placements,
    usedLength,
    fabricWidth,
    layers,
    efficiency,
    waste: 1 - efficiency,
    consumption: totalConsumption,
    perLayer: consumptionPerLayer,
    rotatedCount,
    overflow,
  };
}

// مصرف پارچه بر حسب متر و طول لازم برای هر لایه
export function consumptionSummary(result) {
  return {
    perLayer: Math.round(result.perLayer * 100) / 100,
    total: Math.round(result.totalConsumption * 100) / 100,
    efficiency: Math.round(result.efficiency * 1000) / 10,
    waste: Math.round(result.waste * 1000) / 10,
    overflow: result.overflow.length,
    rotated: result.rotatedCount,
  };
}
