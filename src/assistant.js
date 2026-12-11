// دستیار هوشمند طراحی: درخواست زبان طبیعی را به انتخاب جزء و پارامتر هندسی تبدیل می‌کند.
// موتور پیش‌فرض محلی و بدون اینترنت است؛ می‌توان مدل آنلاین را با setProvider جایگزین کرد.
import { LIBRARY, byCategory, itemById } from '../data/library.js';

let provider = null;

export function setProvider(fn) {
  provider = typeof fn === 'function' ? fn : null;
}

export function hasProvider() {
  return Boolean(provider);
}

export function normalizeFa(s) {
  return String(s || '').toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[ىﻯﯼ]/g, 'ی')
    .replace(/[\u200c\u200f\u200e\u064b-\u0652]/g, '')
    .replace(/[،.,!؟?؛:()"'«»]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const CATEGORY_WORDS = {
  collar: ['یقه', 'برگردان', 'کروات', 'پاپیون'],
  neckline: ['خط گردن', 'گردن', 'دکلته'],
  sleeve: ['آستین', 'استین'],
  cuff: ['سرآستین', 'مچ', 'سردست'],
  skirt: ['دامن', 'کلوش', 'ترک'],
  pants: ['شلوار', 'پاچه', 'دمپا'],
  shorts: ['شلوارک', 'برمودا'],
  pocket: ['جیب'],
  waist: ['کمر'],
  closure: ['زیپ', 'دکمه', 'بسته'],
  front: ['جلو', 'جلوی'],
  back: ['پشت'],
  shoulder: ['سرشانه', 'شانه'],
  silhouette: ['فرم', 'سیلوئت', 'راسته', 'جذب', 'گشاد', 'اورسایز'],
  trim: ['تزئین', 'رافل', 'تور', 'گلدوزی', 'پولک'],
  lining: ['آستر', 'لایی'],
  hood: ['هود', 'کلاه'],
  belt: ['کمربند', 'بند'],
  garment: ['پیراهن', 'بلوز', 'شومیز', 'کت', 'پالتو', 'لباس', 'تونیک', 'مانتو'],
};

const INCREASE_WORDS = ['بیشتر', 'بلندتر', 'پهن‌تر', 'پهنتر', 'گشادتر', 'بزرگ‌تر', 'بزرگتر', 'عمیق‌تر', 'عمیقتر', 'افزایش', 'زیاد'];
const DECREASE_WORDS = ['کمتر', 'کوتاه‌تر', 'کوتاهتر', 'باریک‌تر', 'باریکتر', 'جذب‌تر', 'جذابتر', 'کوچک‌تر', 'کوچکتر', 'کم‌عمق', 'کمتر'];

const PARAM_WORDS = [
  { keys: ['طول', 'قد', 'بلندی'], param: 'length' },
  { keys: ['پهنا', 'عرض'], param: 'width' },
  { keys: ['عمق'], param: 'depth' },
  { keys: ['گشادی', 'کلوش', 'فلاِر'], param: 'flare' },
  { keys: ['حجم', 'پف'], param: 'capGather' },
  { keys: ['ارتفاع'], param: 'height' },
  { keys: ['انحنا'], param: 'curve' },
  { keys: ['میزان برگردان', 'برگردان'], param: 'roll' },
];

function detectCategory(text) {
  const t = normalizeFa(text);
  let best = null;
  let bestLen = 0;
  for (const cat of Object.keys(CATEGORY_WORDS)) {
    for (const word of CATEGORY_WORDS[cat]) {
      const w = normalizeFa(word);
      if (w && t.includes(w) && w.length > bestLen) {
        best = cat;
        bestLen = w.length;
      }
    }
  }
  return best;
}

function matchItem(text, cat) {
  const t = normalizeFa(text);
  const pool = cat ? byCategory(cat) : LIBRARY;
  let best = null;
  let bestLen = 0;
  for (const item of pool) {
    const candidates = [item.fa, item.en, ...(item.tags || [])];
    for (const c of candidates) {
      const n = normalizeFa(c);
      if (n.length >= 2 && t.includes(n) && n.length > bestLen) {
        best = item;
        bestLen = n.length;
      }
    }
  }
  return best;
}

function direction(text) {
  const t = normalizeFa(text);
  const inc = INCREASE_WORDS.some((w) => t.includes(normalizeFa(w)));
  const dec = DECREASE_WORDS.some((w) => t.includes(normalizeFa(w)));
  if (t.includes('کوتاه') && !t.includes('کوتاه‌تر')) return -1;
  if (inc && !dec) return 1;
  if (dec && !inc) return -1;
  return 0;
}

function paramHint(text) {
  const t = normalizeFa(text);
  for (const entry of PARAM_WORDS) {
    for (const key of entry.keys) {
      if (t.includes(normalizeFa(key))) return entry.param;
    }
  }
  return null;
}

function clampParam(item, key, value) {
  const def = item.params[key];
  if (def && typeof def === 'object' && 'min' in def) {
    return Math.min(def.max, Math.max(def.min, value));
  }
  return value;
}

function stepOf(item, key) {
  const def = item.params[key];
  if (def && typeof def === 'object' && 'step' in def) return def.step || 0.5;
  return 0.1;
}

export function interpretLocal(text, state) {
  const changes = [];
  const t = normalizeFa(text);
  if (!t) return { reply: 'درخواست خود را بنویسید؛ مثلاً «آستین را لاله‌ای کن».', changes };

  const wantRemove = t.includes('حذف') || t.includes('بردار') || t.includes('بدون');
  const wantAdd = t.includes('اضافه') || t.includes('بگذار') || t.includes('بزن');
  const cat = detectCategory(text);
  const item = matchItem(text, cat);
  const dir = direction(text);
  const param = paramHint(text);

  if (item && (cat || item.cat)) {
    const category = cat || item.cat;
    const selectable = ['collar', 'neckline', 'sleeve', 'cuff', 'skirt', 'pants', 'shorts', 'pocket',
      'waist', 'closure', 'front', 'back', 'shoulder', 'silhouette', 'trim', 'lining', 'hood', 'belt',
      'garment', 'facing', 'hood', 'slit'];
    if (selectable.includes(category)) {
      if (category === 'pocket' || category === 'trim') {
        if (wantRemove) {
          changes.push({ type: 'removeFromList', key: category === 'pocket' ? 'pockets' : 'trims', value: item.id });
        } else {
          changes.push({ type: 'addToList', key: category === 'pocket' ? 'pockets' : 'trims', value: item.id });
        }
      } else {
        changes.push({ type: 'select', key: category, value: item.id });
      }
    }
    if (param && dir !== 0) {
      const key = param;
      const current = (state.params && state.params[item.id] && state.params[item.id][key] !== undefined)
        ? state.params[item.id][key]
        : (item.params[key] && item.params[key].def !== undefined ? item.params[key].def : 0);
      const def = item.params[key];
      const step = stepOf(item, key) * (def && def.max !== undefined && def.max <= 4 ? 0.5 : 1);
      const value = clampParam(item, key, round2(current + step * dir));
      changes.push({ type: 'param', itemId: item.id, key, value });
    }
    const label = item.fa;
    const parts = [`${label} را انتخاب کردم`];
    if (param && dir !== 0) {
      const def = item.params[param];
      const unit = def ? ` (${def.label})` : '';
      parts.push(`و ${def ? def.label : param}${unit} را ${dir > 0 ? 'افزایش' : 'کاهش'} دادم`);
    }
    return { reply: `${parts.join(' ')}.`, changes, matched: item.id };
  }

  // دستورهای عمومی
  if (t.includes('پیشنهاد') || t.includes('چند مدل') || t.includes('مدل بده')) {
    const combos = suggestOutfits(state);
    return {
      reply: `سه ترکیب پیشنهادی:\n${combos.map((c, i) => `${i + 1}) ${c.text}`).join('\n')}`,
      changes: [],
      suggestions: combos,
    };
  }

  if (t.includes('بررسی') || t.includes('کنترل')) {
    return { reply: 'برای بررسی فنی، به بخش «سازگاری اجزا» بروید؛ هر هشدار همراه با راه‌حل اصلاحی نمایش داده می‌شود.', changes };
  }

  if (t.includes('رسمی') || t.includes('مجلسی')) {
    const collar = byCategory('collar').find((c) => c.pattern === 'collar.rolled');
    const front = byCategory('front').find((f) => f.pattern === 'front.button');
    const fabric = 'silk-charmeuse';
    return {
      reply: 'طرح را رسمی‌تر کردم: یقه برگردان، جلوی دکمه‌دار و پارچه ساتن/ابریشم پیشنهاد می‌شود.',
      changes: [
        { type: 'select', key: 'collar', value: collar.id },
        { type: 'select', key: 'front', value: front.id },
        { type: 'select', key: 'fabric', value: fabric },
      ],
    };
  }

  return {
    reply: 'متوجه نشدم. نمونه: «آستین را لاله‌ای کن»، «یقه را انگلیسی کن»، «دامن را نیم‌کلوش کن»، «جیب اضافه کن»، «چند مدل پیشنهاد بده».',
    changes,
  };
}

function round2(v) {
  return Math.round(v * 100) / 100;
}

export function suggestOutfits(state) {
  const collars = byCategory('collar');
  const sleeves = byCategory('sleeve');
  const skirts = byCategory('skirt');
  const pick = (arr, i) => arr[Math.abs(i) % arr.length];
  const combos = [];
  for (let i = 0; i < 3; i += 1) {
    const collar = pick(collars, i * 7 + 3);
    const sleeve = pick(sleeves, i * 5 + 2);
    const skirt = pick(skirts, i * 4 + 1);
    combos.push({
      text: `${collar.fa} + ${sleeve.fa} + ${skirt.fa}`,
      changes: [
        { type: 'select', key: 'collar', value: collar.id },
        { type: 'select', key: 'sleeve', value: sleeve.id },
        { type: 'select', key: 'bottom', value: skirt.id },
      ],
    });
  }
  void state;
  return combos;
}

export async function interpret(text, state) {
  if (provider) {
    try {
      const res = await provider(text, state);
      if (res && res.reply) return res;
    } catch (err) {
      const local = interpretLocal(text, state);
      return { ...local, reply: `${local.reply}\n(مدل آنلاین پاسخ نداد؛ موتور محلی استفاده شد.)` };
    }
  }
  return interpretLocal(text, state);
}

export function applyAssistantChanges(state, changes) {
  for (const ch of changes) {
    if (ch.type === 'select' && state.design) {
      state.design[ch.key] = ch.value;
    } else if (ch.type === 'param') {
      if (!state.params) state.params = {};
      if (!state.params[ch.itemId]) state.params[ch.itemId] = {};
      state.params[ch.itemId][ch.key] = ch.value;
    } else if (ch.type === 'addToList') {
      if (!Array.isArray(state.design[ch.key])) state.design[ch.key] = [];
      if (!state.design[ch.key].includes(ch.value)) state.design[ch.key].push(ch.value);
    } else if (ch.type === 'removeFromList') {
      if (Array.isArray(state.design[ch.key])) {
        state.design[ch.key] = state.design[ch.key].filter((v) => v !== ch.value);
      }
    }
  }
  return state;
}

export function describeItem(itemId) {
  const item = itemById(itemId);
  if (!item) return '';
  const params = Object.keys(item.params || {}).map((k) => {
    const d = item.params[k];
    return `${d.label}: ${d.def}`;
  }).join('، ');
  return `${item.fa} (${item.en}) — ${params}`;
}
