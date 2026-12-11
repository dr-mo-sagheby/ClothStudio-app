// موتور سازگاری اجزا: بررسی قواعد واقعی الگوسازی و پیشنهاد اصلاح
import { itemById, byCategory } from '../data/library.js';
import { fabricById } from '../data/fabrics.js';

const round1 = (v) => Math.round(v * 10) / 10;

// پارامترهای عددی جزء با بازنویسی‌های کاربر
function numericParams(item, allParams) {
  const out = {};
  const defs = item.params || {};
  for (const key of Object.keys(defs)) {
    const d = defs[key];
    out[key] = d && typeof d === 'object' && 'def' in d ? d.def : d;
  }
  const over = (allParams && allParams[item.id]) || {};
  for (const key of Object.keys(over)) {
    const v = Number(over[key]);
    if (!Number.isFinite(v)) continue;
    const d = defs[key];
    out[key] = d && typeof d === 'object' && 'min' in d
      ? Math.min(d.max, Math.max(d.min, v)) : v;
  }
  return out;
}

export function validate(state, drafted) {
  const checks = [];
  const metrics = drafted.metrics || {};
  const pieces = drafted.pieces || [];
  const design = state.design || {};
  const get = (key) => {
    const item = design[key] ? itemById(design[key]) : null;
    return item ? { ...item, params: numericParams(item, state.params) } : null;
  };

  const neckline = get('neckline');
  const collar = get('collar');
  const sleeve = get('sleeve');
  const cuff = get('cuff');
  const shoulder = get('shoulder');
  const closure = get('closure');
  const silhouette = get('silhouette');
  const waist = get('waist');
  const fabric = fabricById(design.fabric);

  const add = (c) => checks.push({ id: `chk-${checks.length + 1}`, level: 'info', ...c });

  // ۱. یقه و خط گردن
  if (collar && neckline) {
    const neckLen = metrics.neckLength || 0;
    const band = Math.max(6, neckLen);
    if (collar.pattern === 'collar.shawl' && neckline.pattern === 'neck.v' && neckline.params.depth < 12) {
      add({
        level: 'warn',
        fa: 'یقه شالی با هفت کم‌عمق، برگردان کافی ایجاد نمی‌کند. عمق هفت را بیشتر کنید یا یقه برگردان انتخاب کنید.',
        fix: { kind: 'param', itemId: neckline.id, key: 'depth', value: Math.max(14, neckline.params.depth) },
        fixLabel: 'عمق هفت را ۱۴ کنید',
      });
    }
    if (collar.pattern === 'collar.stand' && neckline.pattern === 'neck.boat') {
      add({
        level: 'error',
        fa: 'یقه ایستاده روی خط گردن قایقی دوخت‌شدنی نیست؛ پایه یقه باید روی خط گردن با انحنای مناسب بنشیند.',
        fix: { kind: 'selection', key: 'neckline', value: byCategory('neckline')[0].id },
        fixLabel: 'خط گردن گرد انتخاب کن',
      });
    }
    if (band > neckLen * 1.25 && neckline.pattern !== 'neck.halter') {
      add({ level: 'warn', fa: 'طول نوار یقه با خط گردن هم‌خوان نیست؛ اختلاف بیش از ۲۵٪ است.' });
    }
  }

  // ۲. آستین و حلقه آستین
  if (sleeve && sleeve.pattern !== 'sleeve.sleeveless' && metrics.sleeveCapLen && metrics.armholeTotal) {
    const ease = metrics.sleeveCapLen - metrics.armholeTotal;
    const ratio = ease / metrics.armholeTotal;
    if (ratio < 0.005) {
      add({
        level: 'error',
        fa: `محیط تاج آستین (${round1(metrics.sleeveCapLen)}) از حلقه آستین (${round1(metrics.armholeTotal)}) کوچک‌تر است؛ آستین دوخت نمی‌شود.`,
        fix: { kind: 'param', itemId: sleeve.id, key: 'capHeight', value: 1.15 },
        fixLabel: 'بلندی تاج را زیاد کن',
      });
    } else if (ratio > 0.12 && !sleeve.params.capGather) {
      add({
        level: 'warn',
        fa: `چین تاج آستین ${round1(ease)} سانتی‌متر است؛ برای آستین بدون چین زیاد است.`,
        fix: { kind: 'param', itemId: sleeve.id, key: 'capHeight', value: 0.9 },
        fixLabel: 'بلندی تاج را کم کن',
      });
    } else {
      add({
        level: 'info',
        fa: `تطبیق آستین: چین تاج ${round1(ease)} سانتی‌متر (${Math.round(ratio * 100)}٪ حلقه) — قابل دوخت.`,
      });
    }
    if (sleeve.level === 'approx') {
      add({
        level: 'warn',
        fa: `${sleeve.fa} نیازمند تنظیم دستی منحنی اتصال است؛ پیش از برش، خط درز را روی الگو بازبینی کنید.`,
      });
    }
  }

  // ۳. سرآستین و دهانه آستین
  if (cuff && metrics.sleeveHem && metrics.cuffLen) {
    const diff = metrics.cuffLen - metrics.sleeveHem;
    if (Math.abs(diff) > 2.5) {
      add({
        level: 'warn',
        fa: `طول سرآستین ${round1(metrics.cuffLen)} و دهانه آستین ${round1(metrics.sleeveHem)} است؛ اختلاف ${round1(Math.abs(diff))} سانتی‌متر باید با چین یا گشادی جبران شود.`,
        fix: { kind: 'param', itemId: cuff.id, key: 'ease', value: Math.max(0, Math.round(diff * 10) / 10) },
        fixLabel: 'آزادی سرآستین را تطبیق بده',
      });
    }
  }

  // ۴. جیب و سطح جلو
  const frontPiece = pieces.find((p) => p.id === 'bodice-front');
  if (frontPiece && Array.isArray(design.pockets)) {
    for (const pid of design.pockets) {
      const pocket = itemById(pid);
      if (!pocket || !frontPiece.bounds) continue;
      const width = pocket.params.width || 12;
      if (width > frontPiece.bounds.width * 0.8) {
        add({
          level: 'warn',
          fa: `جیب «${pocket.fa}» با پهنای ${round1(width)} روی جلوی لباس جا نمی‌شود.`,
          fix: { kind: 'param', itemId: pocket.id, key: 'width', value: Math.round(frontPiece.bounds.width * 0.5) },
          fixLabel: 'پهنای جیب را کم کن',
        });
      }
    }
  }

  // ۵. بسته‌شدن و طول درز
  if (closure && closure.pattern !== 'closure.none') {
    const frontLen = metrics.frontNeckLen ? metrics.waistFront : 0;
    void frontLen;
    if (closure.params.length && metrics.waistFront && closure.params.length > metrics.waistFront) {
      add({
        level: 'warn',
        fa: 'طول بسته‌شدن از خط جلوی لباس بیشتر است.',
        fix: { kind: 'param', itemId: closure.id, key: 'length', value: 20 },
        fixLabel: 'طول زیپ را کوتاه کن',
      });
    }
  }

  // ۶. کمر و طول کمربند
  if (waist && waist.params.elastic && silhouette && silhouette.params.bustEase < 6) {
    add({
      level: 'info',
      fa: 'کمر کشی با آزادی کم، جمع‌شدگی ناخواسته ایجاد می‌کند؛ آزادی سینه را بیشتر کنید.',
    });
  }

  // ۷. پارچه و ساختار
  if (fabric) {
    if (sleeve && sleeve.params.capGather > 0.25 && fabric.body < 0.45) {
      add({
        level: 'warn',
        fa: `پارچه «${fabric.fa}» برای حجم آستین ${sleeve.fa} ایستایی کافی ندارد؛ پارچه با body بالاتر (اورگانزا، تافتا) انتخاب کنید.`,
      });
    }
    if (silhouette && silhouette.params.hemFlare > 2.2 && fabric.drape < 0.35) {
      add({
        level: 'warn',
        fa: `کلوش کامل با پارچه کم‌ریزش «${fabric.fa}» بد می‌افتد؛ پارچه روان‌تر انتخاب کنید.`,
      });
    }
    if (fabric.stretch > 0.2 && !waist) {
      add({
        level: 'info',
        fa: 'پارچه کشی است؛ آزادی لباس را کم کنید تا الگو گشاد نشود.',
      });
    }
    if (fabric.grainDir === 'width' && ((fabric.uses || []).includes('pants'))) {
      add({ level: 'info', fa: 'راستای تار این پارچه در عرض است؛ چیدمان قطعات را بازبینی کنید.' });
    }
  }

  // ۸. سرشانه و اپل
  if (shoulder && shoulder.params.pad > 0.5 && !pieces.some((p) => p.role === 'shoulder-pad')) {
    add({
      level: 'info',
      fa: 'سرشانه اپل‌دار نیاز به اپل جداگانه دارد؛ اپل به قطعات اضافه شد.',
      fix: { kind: 'selection', key: 'lining', value: byCategory('lining').find((x) => x.pattern === 'lining.pad').id },
      fixLabel: 'اپل را اضافه کن',
    });
  }

  // ۹. ساسون و حجم
  if (neckline && neckline.params.depth > metrics.armholeFront * 0.9) {
    add({
      level: 'warn',
      fa: 'عمق خط گردن نزدیک حلقه آستین است؛ احتمال بازشدن در رفت‌وآمد زیاد است.',
    });
  }

  // ۱۰. تعداد قطعات
  if (!pieces.length) {
    add({ level: 'error', fa: 'هیچ قطعه‌ای تولید نشد؛ نوع لباس یا فرم را انتخاب کنید.' });
  }

  const errors = checks.filter((c) => c.level === 'error').length;
  const warns = checks.filter((c) => c.level === 'warn').length;
  return { checks, errors, warns, ok: errors === 0 };
}

export function applyFix(state, fix) {
  if (!fix) return state;
  if (fix.kind === 'selection') {
    state.design[fix.key] = fix.value;
  } else if (fix.kind === 'param') {
    if (!state.params) state.params = {};
    if (!state.params[fix.itemId]) state.params[fix.itemId] = {};
    state.params[fix.itemId][fix.key] = fix.value;
  }
  return state;
}
