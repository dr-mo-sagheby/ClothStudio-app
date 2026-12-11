// کتابخانه ساختاریافته اجزای پوشاک
// هر جزء: شناسه یکتا، نام فارسی/انگلیسی، دسته، پارامترهای قابل تنظیم، خانواده الگو،
// نقاط اتصال، سازگاری و سطح دشواری. افزودن جزء جدید = افزودن یک آیتم به همین فهرست
// یا ساخت آن با ابزار «ساخت جزء جدید» در برنامه.

const P = (label, min, max, def, step = 0.5) => ({ label, min, max, def, step });

// پارامترهای پیش‌فرض هر دسته (هر جزء می‌تواند بازنویسی کند)
export const CATEGORY_PARAMS = {
  silhouette: { hemFlare: P('گشادی دامن', 0.8, 3, 1), length: P('ضریب قد', 0.6, 1.3, 1, 0.05),
    waistDrop: P('افتادگی کمر', -2, 12, 0), bustEase: P('آزادی سینه', 0, 30, 6) },
  neckline: { width: P('پهنا', 5, 14, 7), depth: P('عمق', 0, 22, 7),
    curve: P('انحنا', 0, 1, 0.5, 0.05), offset: P('جابه‌جایی', -5, 5, 0) },
  collar: { stand: P('بلندی پایه', 1, 8, 3), width: P('پهنای برگردان', 2, 14, 6),
    curve: P('انحنا', -6, 6, 0), roll: P('برگردان', 0, 4, 1) },
  sleeve: { length: P('طول', 0.1, 1.15, 0.62, 0.05), capHeight: P('بلندی تاج', 0.5, 1.4, 1, 0.05),
    capGather: P('چین تاج', 0, 0.6, 0, 0.02), hemFlare: P('گشادی مچ', 0, 1.2, 0, 0.05),
    widthScale: P('پهنا', 0.7, 1.6, 1, 0.05) },
  cuff: { height: P('ارتفاع', 1, 12, 4), fold: P('دوبل', 0, 1, 0), shape: P('انحنا', 0, 1, 0, 0.05),
    ease: P('آزادی', 0, 6, 1.5) },
  shoulder: { drop: P('افتادگی', 0, 10, 4), width: P('پهنا', -3, 6, 0), pad: P('اپل', 0, 3, 0),
    extension: P('ادامه سرشانه', 0, 8, 0) },
  front: { opening: P('بازشو', 0, 40, 0), placket: P('پهنای پلاکت', 1.5, 10, 3),
    buttons: P('تعداد دکمه', 0, 12, 0, 1), overlap: P('روی‌هم‌افتادگی', 0, 8, 0) },
  back: { neckDrop: P('افتادگی یقه پشت', 0, 12, 2), opening: P('بازشو پشت', 0, 40, 0) },
  waist: { drop: P('محل کمر', -6, 14, 0), height: P('ارتفاع کمر', 0, 14, 0), elastic: P('کشی', 0, 1, 0) },
  skirt: { length: P('قد', 0.4, 1.2, 0.85, 0.05), flare: P('گشادی', 0.85, 3.2, 1.6, 0.05),
    panels: P('تعداد ترک', 1, 12, 2, 1), slit: P('چاک', 0, 50, 0) },
  pants: { length: P('قد', 0.6, 1.15, 1, 0.05), flare: P('گشادی دمپا', 0.7, 1.8, 1, 0.05),
    rise: P('فاق', -4, 12, 0) },
  shorts: { length: P('قد', 0.3, 0.7, 0.5, 0.05), flare: P('گشادی دمپا', 0.8, 1.6, 1, 0.05),
    rise: P('فاق', -4, 10, 0) },
  pocket: { width: P('پهنا', 6, 24, 12), height: P('ارتفاع', 6, 28, 14), depth: P('عمق', 0, 8, 1),
    angle: P('زاویه', -40, 40, 0), position: P('موقعیت افقی', 0, 1, 0.55, 0.05),
    side: P('فاصله از پهلو', 2, 16, 6) },
  closure: { length: P('طول', 6, 90, 20), width: P('پهنا', 0.5, 6, 1.5),
    spacing: P('فاصله دکمه‌ها', 3, 16, 8), hidden: P('مخفی', 0, 1, 0) },
  facing: { width: P('پهنا', 1, 8, 3), shape: P('انحنا', 0, 1, 0.3, 0.05) },
  shaping: { intake: P('میزان ساسون', 0.5, 8, 3), position: P('موقعیت', 0, 1, 0.5, 0.05),
    length: P('طول', 5, 22, 11), shift: P('انتقال', -6, 6, 0) },
  slit: { length: P('طول', 2, 50, 12), width: P('پهنا', 0, 4, 0.5) },
  belt: { width: P('پهنا', 1, 12, 4), length: P('طول', 0.5, 1.3, 1, 0.05), buckle: P('سگک', 0, 1, 0) },
  trim: { density: P('تراکم', 0.1, 1, 0.5, 0.05), width: P('پهنا', 1, 14, 4),
    layers: P('لایه', 1, 4, 1, 1) },
  lining: { coverage: P('پوشش', 0.2, 1, 1, 0.05), volume: P('حجم', 0, 1, 0, 0.05) },
  hood: { height: P('ارتفاع', 15, 45, 30), depth: P('عمق', 5, 30, 16), width: P('پهنا', 15, 40, 24) },
  layer: { panels: P('تعداد لایه', 2, 4, 2, 1), overlap: P('روی‌هم', 0, 12, 3) },
  traditional: { length: P('قد', 0.6, 1.3, 1, 0.05), flare: P('گشادی', 0.8, 2.5, 1.1, 0.05),
    sleeveWidth: P('گشادی آستین', 0.6, 2.4, 1, 0.05) },
  garment: { length: P('ضریب قد', 0.6, 1.6, 1, 0.05), bustEase: P('آزادی سینه', 0, 30, 6) },
};

export const CATEGORIES = [
  { id: 'garment', fa: 'نوع لباس', step: 1 },
  { id: 'silhouette', fa: 'فرم کلی', step: 2 },
  { id: 'neckline', fa: 'خط گردن', step: 4 },
  { id: 'shoulder', fa: 'سرشانه', step: 5 },
  { id: 'sleeve', fa: 'آستین', step: 6 },
  { id: 'cuff', fa: 'سرآستین', step: 7 },
  { id: 'collar', fa: 'یقه', step: 4 },
  { id: 'front', fa: 'جلوی لباس', step: 8 },
  { id: 'back', fa: 'پشت لباس', step: 9 },
  { id: 'waist', fa: 'کمر', step: 10 },
  { id: 'skirt', fa: 'دامن', step: 11 },
  { id: 'pants', fa: 'شلوار', step: 11 },
  { id: 'shorts', fa: 'شلوارک', step: 11 },
  { id: 'pocket', fa: 'جیب', step: 12 },
  { id: 'closure', fa: 'بسته‌شدن', step: 13 },
  { id: 'trim', fa: 'تزئینات', step: 14 },
  { id: 'lining', fa: 'آستر و لایه داخلی', step: 15 },
  { id: 'hood', fa: 'کلاه و هود', step: 15 },
  { id: 'layer', fa: 'چندلایه', step: 15 },
  { id: 'facing', fa: 'سجاف', step: 15 },
  { id: 'shaping', fa: 'ساسون و برش', step: 4 },
  { id: 'slit', fa: 'چاک', step: 11 },
  { id: 'belt', fa: 'کمربند و بند', step: 13 },
  { id: 'traditional', fa: 'پوشاک سنتی', step: 1 },
];

let counter = 0;
const LIB = [];

function slugify(text) {
  return String(text).trim().toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function add(cat, fa, en, extra = {}) {
  counter += 1;
  const slug = slugify(en || fa) || 'item';
  const id = `${cat}.${slug}-${counter}`;
  const params = {};
  const base = CATEGORY_PARAMS[cat] || {};
  for (const key of Object.keys(base)) params[key] = { ...base[key] };
  const overrides = extra.params || {};
  for (const key of Object.keys(overrides)) {
    const v = overrides[key];
    params[key] = params[key] ? { ...params[key], def: v } : v;
  }
  const item = {
    id, cat, fa, en: en || fa, params,
    pattern: extra.pattern || `${cat}.plain`,
    tags: extra.tags || [],
    difficulty: extra.difficulty || 2,
    level: extra.level || 'full',
    attach: extra.attach || [],
    requires: extra.requires || [],
    fabrics: extra.fabrics || [],
    top: extra.top !== undefined ? extra.top : cat !== 'skirt' && cat !== 'pants' && cat !== 'shorts',
    bottomKind: extra.bottomKind || null,
    lengthFactor: extra.lengthFactor || 1,
    note: extra.note || '',
  };
  LIB.push(item);
  return item;
}

// ۱. فرم و سیلوئت کلی
add('silhouette', 'راسته', 'Straight', { params: { hemFlare: 1, length: 1 } });
add('silhouette', 'جذب', 'Fitted', { params: { hemFlare: 0.95, bustEase: 4, waistDrop: 0 } });
add('silhouette', 'نیمه‌آزاد', 'Semi-fitted', { params: { hemFlare: 1.15, bustEase: 8 } });
add('silhouette', 'آزاد', 'Loose', { params: { hemFlare: 1.4, bustEase: 14 } });
add('silhouette', 'اورسایز', 'Oversized', { params: { hemFlare: 1.6, bustEase: 22, waistDrop: 4 } });
add('silhouette', 'فون', 'A-Line', { params: { hemFlare: 1.8 } });
add('silhouette', 'کلوش', 'Circle skirt silhouette', { params: { hemFlare: 2.4 } });
add('silhouette', 'نیم‌کلوش', 'Half circle', { params: { hemFlare: 2.0 } });
add('silhouette', 'تمام‌کلوش', 'Full circle', { params: { hemFlare: 3.0 } });
add('silhouette', 'فون معکوس', 'Reverse A-line', { params: { hemFlare: 0.85, length: 0.95 } });
add('silhouette', 'پرنسسی', 'Princess', { pattern: 'front.princess' });
add('silhouette', 'امپایر', 'Empire', { params: { waistDrop: -8, length: 1.05 } });
add('silhouette', 'شیفت', 'Shift', { params: { hemFlare: 1.05, bustEase: 6 } });
add('silhouette', 'پپلوم', 'Peplum', { params: { hemFlare: 1.3 }, tags: ['پپلوم'] });
add('silhouette', 'نامتقارن', 'Asymmetric', { params: { hemFlare: 1.3 }, pattern: 'front.asymmetric' });
add('silhouette', 'لایه‌ای', 'Layered', { pattern: 'layer.panels' });
add('silhouette', 'دراپه', 'Draped', { pattern: 'front.drape' });
add('silhouette', 'رپ', 'Wrap', { pattern: 'front.wrap' });
add('silhouette', 'سارافونی', 'Sundress', { bottomKind: 'skirt' });
add('silhouette', 'کیمونو', 'Kimono silhouette', { params: { hemFlare: 1.2 }, pattern: 'sleeve.kimono' });
add('silhouette', 'تونیک', 'Tunic', { params: { length: 0.9 } });
add('silhouette', 'ساعت‌شنی', 'Hourglass', { params: { hemFlare: 1.5, bustEase: 6 } });
add('silhouette', 'باکسی', 'Boxy', { params: { hemFlare: 1.1, bustEase: 16 } });
add('silhouette', 'زنگوله‌ای', 'Bell', { params: { hemFlare: 2.0 } });
add('silhouette', 'بادکنکی', 'Balloon', { params: { hemFlare: 1.6, length: 0.85 } });
add('silhouette', 'ترکیبی', 'Mixed silhouette', { params: { hemFlare: 1.5 } });

// ۲. خط گردن (فرم یقه‌برگردان بدن)
const NE = (fa, en, pattern, params = {}, extra = {}) =>
  add('neckline', fa, en, { pattern, params, attach: ['neck'], ...extra });
NE('یقه گرد', 'Round neckline', 'neck.round', { depth: 7, width: 7 });
NE('یقه هفت', 'V neckline', 'neck.v', { depth: 15, width: 8 });
NE('یقه چهارگوش', 'Square neckline', 'neck.square', { depth: 9, width: 8 });
NE('یقه قایقی', 'Boat neckline', 'neck.boat', { depth: 2, width: 11 });
NE('یقه U', 'U neckline', 'neck.scoop', { depth: 11, width: 8 });
NE('یقه بیضی', 'Oval neckline', 'neck.round', { depth: 10, width: 6, curve: 0.85 });
NE('یقه قلبی', 'Sweetheart neckline', 'neck.heart', { depth: 9, width: 8 });
NE('یقه هفت عمیق', 'Deep V', 'neck.v', { depth: 22, width: 9 });
NE('یقه هفت کم‌عمق', 'Shallow V', 'neck.v', { depth: 8, width: 7 });
NE('یقه باز', 'Open neckline', 'neck.scoop', { depth: 14, width: 11 });
NE('یقه بسته', 'Closed neckline', 'neck.round', { depth: 2, width: 6.5 });
NE('یقه نامتقارن', 'Asymmetric neckline', 'neck.asymmetric', { depth: 12, width: 8 });
NE('یقه یک‌طرفه', 'One-shoulder neckline', 'neck.halter', { width: 10, depth: 6 });
NE('یقه آف‌شولدر', 'Off-shoulder neckline', 'neck.offshoulder', { width: 12, depth: 1 });
NE('یقه اسکوپ', 'Scoop neckline', 'neck.scoop', { depth: 12, width: 9 });
NE('یقه کلید', 'Keyhole neckline', 'neck.keyhole', { depth: 10, width: 5 });
NE('یقه ایستاده در گردن', 'High neck', 'neck.high', { depth: 0, width: 6 });
NE('یقه هالتر', 'Halter neckline', 'neck.halter', { depth: 8, width: 7 });

// ۳. یقه‌ها
const CO = (fa, en, pattern, params = {}, extra = {}) =>
  add('collar', fa, en, { pattern, params, attach: ['neck'], ...extra });
CO('یقه دیپلمات', 'Diplomat collar', 'collar.stand', { stand: 3, width: 3 });
CO('یقه ایستاده کوتاه', 'Short stand collar', 'collar.stand', { stand: 2 });
CO('یقه ایستاده بلند', 'Tall stand collar', 'collar.stand', { stand: 5 });
CO('یقه اسکی', 'Ski collar', 'collar.stand', { stand: 3.5, curve: 1 });
CO('یقه رول‌شونده', 'Roll collar', 'collar.rolled', { stand: 2.5, width: 4 });
CO('یقه ماندارین', 'Mandarin collar', 'collar.stand', { stand: 2.5, width: 2.5 });
CO('یقه چینی', 'Chinese collar', 'collar.stand', { stand: 3, width: 3 });
CO('یقه ایستاده دکمه‌دار', 'Buttoned stand collar', 'collar.stand', { stand: 3 }, { requires: ['closure'] });
CO('یقه ایستاده زیپ‌دار', 'Zipped stand collar', 'collar.stand', { stand: 3 }, { requires: ['closure'] });
CO('یقه ایستاده چین‌دار', 'Gathered stand collar', 'collar.stand', { stand: 3 }, { tags: ['چین'] });
CO('یقه ایستاده برش‌دار', 'Seamed stand collar', 'collar.stand', { stand: 3.5 }, { tags: ['برش'] });
CO('یقه انگلیسی', 'English collar', 'collar.rolled', { stand: 2.5, width: 7, roll: 1.5 });
CO('یقه آمریکایی', 'American collar', 'collar.rolled', { stand: 2, width: 6, roll: 1 });
CO('یقه آرشال', 'Archall collar', 'collar.shawl', { width: 8, curve: 2 });
CO('یقه شالی', 'Shawl collar', 'collar.shawl', { width: 8, curve: 3 });
CO('یقه بلیزر', 'Blazer collar', 'collar.rolled', { stand: 2.5, width: 7.5 });
CO('یقه بی‌بی', 'Baby collar', 'collar.flat', { width: 4, curve: 2 });
CO('یقه پیترپن', 'Peter Pan collar', 'collar.flat', { width: 5, curve: 2.5 });
CO('یقه برگردان کلاسیک', 'Classic flat collar', 'collar.flat', { width: 5 });
CO('یقه برگردان پهن', 'Wide flat collar', 'collar.flat', { width: 8 });
CO('یقه برگردان باریک', 'Narrow flat collar', 'collar.flat', { width: 3 });
CO('یقه برگردان نامتقارن', 'Asymmetric flat collar', 'collar.flat', { width: 6, curve: 1 });
CO('یقه شکاری', 'Safari collar', 'collar.flat', { width: 6, curve: 1.5 });
CO('یقه کت', 'Suit collar', 'collar.rolled', { stand: 2.5, width: 7 });
CO('یقه پالتویی', 'Coat collar', 'collar.rolled', { stand: 3, width: 9 });
CO('یقه اسپورتی', 'Sport collar', 'collar.flat', { width: 5, curve: 1 });
CO('یقه دراپه', 'Draped collar', 'collar.shawl', { width: 10, curve: 3 });
CO('یقه آبشاری', 'Cascade collar', 'collar.shawl', { width: 12, curve: 4 });
CO('یقه چین‌دار', 'Gathered collar', 'collar.ruffle', { width: 5 }, { tags: ['چین'] });
CO('یقه پلیسه', 'Pleated collar', 'collar.ruffle', { width: 6 }, { tags: ['پیلی'] });
CO('یقه موج‌دار', 'Wave collar', 'collar.ruffle', { width: 6, curve: 3 });
CO('یقه کلوش', 'Circle collar', 'collar.ruffle', { width: 8, curve: 4 });
CO('یقه کرواتی', 'Kroati collar', 'collar.tie', { width: 4 });
CO('یقه پاپیونی', 'Bow collar', 'collar.tie', { width: 5 });
CO('یقه گره‌ای', 'Knotted collar', 'collar.tie', { width: 4 });
CO('یقه کراواتی', 'Tie collar', 'collar.tie', { width: 4 });
CO('یقه هالتر', 'Halter collar', 'collar.tie', { width: 3 });
CO('یقه ضربدری', 'Crossover collar', 'collar.rolled', { stand: 2, width: 5 });
CO('یقه پیچشی', 'Twisted collar', 'collar.shawl', { width: 7, curve: 2 });
CO('یقه رافل', 'Ruffle collar', 'collar.ruffle', { width: 7, curve: 3 });
CO('یقه چندلایه', 'Multi-layer collar', 'collar.ruffle', { width: 8 }, { tags: ['لایه'] });
CO('یقه گیپوری', 'Guipure collar', 'collar.flat', { width: 6 }, { fabrics: ['lace-net'] });
CO('یقه توری', 'Lace collar', 'collar.flat', { width: 5 }, { fabrics: ['lace-net'] });
CO('یقه تزئینی جداشونده', 'Detachable collar', 'collar.flat', { width: 5 }, { tags: ['جداشونده'] });
CO('یقه ترکیبی', 'Combined collar', 'collar.rolled', { stand: 2.5, width: 6.5 });
CO('یقه فانتزی', 'Fantasy collar', 'collar.ruffle', { width: 9, curve: 4 });
CO('یقه هودی', 'Hood collar', 'collar.hooded', { width: 8 }, { requires: ['hood'] });

// ۴. آستین‌های پایه
const SL = (fa, en, pattern, params = {}, extra = {}) =>
  add('sleeve', fa, en, { pattern, params, attach: ['armhole'], ...extra });
SL('آستین ساده', 'Basic sleeve', 'sleeve.setIn', { length: 0.62 });
SL('آستین راسته', 'Straight sleeve', 'sleeve.setIn', { length: 0.7, hemFlare: 0 });
SL('آستین جذب', 'Fitted sleeve', 'sleeve.setIn', { length: 0.6, widthScale: 0.95 });
SL('آستین آزاد', 'Loose sleeve', 'sleeve.setIn', { length: 0.65, widthScale: 1.15 });
SL('آستین کوتاه', 'Short sleeve', 'sleeve.setIn', { length: 0.25 });
SL('آستین نیمه‌کوتاه', 'Half sleeve', 'sleeve.setIn', { length: 0.35 });
SL('آستین سه‌ربع', 'Three-quarter sleeve', 'sleeve.setIn', { length: 0.5 });
SL('آستین بلند', 'Long sleeve', 'sleeve.setIn', { length: 0.98 });
SL('آستین تا آرنج', 'Elbow sleeve', 'sleeve.setIn', { length: 0.56 });
SL('آستین تا مچ', 'Wrist sleeve', 'sleeve.setIn', { length: 1 });
SL('آستین بدون درز رویی', 'Sleeve without top seam', 'sleeve.setIn', { length: 0.7 }, { note: 'درز رویی حذف می‌شود' });
// حجمی
SL('آستین پفی', 'Puff sleeve', 'sleeve.puff', { length: 0.3, capGather: 0.35, widthScale: 1.15 }, { difficulty: 3 });
SL('آستین پفی سرشانه', 'Shoulder puff sleeve', 'sleeve.puff', { length: 0.28, capGather: 0.45 }, { difficulty: 3 });
SL('آستین پفی مچ', 'Wrist puff sleeve', 'sleeve.puff', { length: 0.55, capGather: 0.2, hemFlare: 0.3 }, { difficulty: 3 });
SL('آستین پفی دوطرفه', 'Double puff sleeve', 'sleeve.puff', { length: 0.5, capGather: 0.3, hemFlare: 0.25 }, { difficulty: 4 });
SL('آستین بادکنکی', 'Balloon sleeve', 'sleeve.puff', { length: 0.62, widthScale: 1.3, capGather: 0.1, hemFlare: 0.2 }, { difficulty: 3 });
SL('آستین فانوسی', 'Lantern sleeve', 'sleeve.puff', { length: 0.6, widthScale: 1.35, capGather: 0.12, hemFlare: 0.35 }, { difficulty: 4 });
SL('آستین لاله‌ای', 'Tulip sleeve', 'sleeve.flare', { length: 0.5, hemFlare: 0.55, widthScale: 1.05 }, { difficulty: 3 });
SL('آستین گلبرگی', 'Petal sleeve', 'sleeve.flare', { length: 0.5, hemFlare: 0.45 }, { difficulty: 3 });
SL('آستین کلوش', 'Flared sleeve', 'sleeve.flare', { length: 0.85, hemFlare: 0.9 });
SL('آستین زنگوله‌ای', 'Bell sleeve', 'sleeve.flare', { length: 0.75, hemFlare: 0.8, capHeight: 0.9 });
SL('آستین شیپوری', 'Trumpet sleeve', 'sleeve.flare', { length: 0.9, hemFlare: 0.6 });
SL('آستین رافل', 'Ruffled sleeve', 'sleeve.flare', { length: 0.6, hemFlare: 0.7 }, { difficulty: 3 });
SL('آستین چین‌دار', 'Gathered sleeve', 'sleeve.puff', { length: 0.6, capGather: 0.18, widthScale: 1.2 }, { difficulty: 3 });
SL('آستین پلیسه', 'Pleated sleeve', 'sleeve.flare', { length: 0.7, hemFlare: 0.5 }, { tags: ['پیلی'] });
SL('آستین لایه‌ای', 'Layered sleeve', 'sleeve.flare', { length: 0.7, hemFlare: 0.6 }, { tags: ['لایه'] });
SL('آستین موج‌دار', 'Wavy sleeve', 'sleeve.flare', { length: 0.55, hemFlare: 0.5 });
SL('آستین دوبل', 'Double sleeve', 'sleeve.setIn', { length: 0.7 }, { tags: ['دوبل'] });
SL('آستین سه‌لایه', 'Three-layer sleeve', 'sleeve.setIn', { length: 0.7 }, { tags: ['لایه'] });
SL('آستین پیله‌دار', 'Cocoon sleeve', 'sleeve.puff', { length: 0.68, widthScale: 1.25, hemFlare: 0.2 }, { difficulty: 4 });
SL('آستین پفی با مچ جذب', 'Puff with fitted wrist', 'sleeve.puff', { length: 0.62, capGather: 0.25, hemFlare: 0.05 });
SL('آستین پفی با سرآستین باز', 'Puff with open cuff', 'sleeve.puff', { length: 0.55, capGather: 0.3 }, { requires: ['cuff'] });
SL('آستین چین‌دار در تاج', 'Cap-gathered sleeve', 'sleeve.puff', { length: 0.6, capGather: 0.4 });
SL('آستین چین‌دار در مچ', 'Wrist-gathered sleeve', 'sleeve.puff', { length: 0.6, hemFlare: 0.3 });
SL('آستین بادبزنی', 'Fan sleeve', 'sleeve.flare', { length: 0.55, hemFlare: 1.1 }, { difficulty: 4 });
// ساختاری
SL('آستین رگلان', 'Raglan sleeve', 'sleeve.raglan', { length: 0.95, capHeight: 0.75 }, { level: 'approx', difficulty: 4 });
SL('آستین کیمونو', 'Kimono sleeve', 'sleeve.kimono', { length: 0.6 }, { level: 'approx', difficulty: 4 });
SL('آستین خفاشی', 'Batwing sleeve', 'sleeve.kimono', { length: 0.35, widthScale: 1.5 }, { level: 'approx', difficulty: 4 });
SL('آستین سرخود', 'Built-up sleeve', 'sleeve.setIn', { length: 0.2 });
SL('آستین افتاده', 'Drop shoulder sleeve', 'sleeve.setIn', { length: 0.6, capHeight: 0.7 });
SL('آستین بدون سرشانه', 'Sleeveless armhole', 'sleeve.sleeveless', { length: 0.08 }, { requires: ['facing'] });
SL('آستین یک‌تکه', 'One-piece sleeve', 'sleeve.setIn', { length: 0.9 });
SL('آستین دوتکه', 'Two-piece sleeve', 'sleeve.setIn', { length: 0.95 }, { tags: ['دوتکه'] });
SL('آستین سه‌تکه', 'Three-piece sleeve', 'sleeve.setIn', { length: 0.95 }, { tags: ['سه‌تکه'] });
SL('آستین برش‌دار', 'Seamed sleeve', 'sleeve.setIn', { length: 0.7 }, { tags: ['برش'] });
SL('آستین عصایی', 'Cane sleeve', 'sleeve.flare', { length: 0.85, hemFlare: 0.7 });
SL('آستین با برش عمودی', 'Vertical seamed sleeve', 'sleeve.setIn', { length: 0.7 }, { tags: ['برش عمودی'] });
SL('آستین با برش افقی', 'Horizontal seamed sleeve', 'sleeve.setIn', { length: 0.7 }, { tags: ['برش افقی'] });
SL('آستین با برش مورب', 'Diagonal seamed sleeve', 'sleeve.setIn', { length: 0.7 }, { tags: ['برش مورب'] });
SL('آستین دارای پیلی', 'Pleated head sleeve', 'sleeve.puff', { length: 0.6 }, { tags: ['پیلی'] });
SL('آستین دارای ساسون', 'Darted sleeve', 'sleeve.setIn', { length: 0.7 }, { tags: ['ساسون'] });
SL('آستین دارای پنل تزئینی', 'Panel sleeve', 'sleeve.setIn', { length: 0.75 }, { tags: ['پنل'] });
// خاص
SL('آستین ژولیت', 'Juliet sleeve', 'sleeve.puff', { length: 0.55, capGather: 0.4, widthScale: 1.1 }, { difficulty: 3 });
SL('آستین اسقف', 'Bishop sleeve', 'sleeve.puff', { length: 0.95, widthScale: 1.2, hemFlare: 0.5 }, { difficulty: 3 });
SL('آستین فرشته', 'Angel sleeve', 'sleeve.flare', { length: 0.9, hemFlare: 0.7 });
SL('آستین شیروانی', 'Cape sleeve', 'sleeve.flare', { length: 0.55, hemFlare: 1.2 }, { difficulty: 4 });
SL('آستین شکاف‌دار', 'Slit sleeve', 'sleeve.setIn', { length: 0.9 }, { requires: ['slit'] });
SL('آستین چاک‌دار', 'Sleeve with vent', 'sleeve.setIn', { length: 0.9 }, { requires: ['slit'] });
SL('آستین زنجیری', 'Chain sleeve', 'sleeve.flare', { length: 0.85, hemFlare: 0.4 });
SL('آستین بندی', 'Strapped sleeve', 'sleeve.setIn', { length: 0.85 }, { requires: ['belt'] });
SL('آستین کات‌اوت', 'Cut-out sleeve', 'sleeve.setIn', { length: 0.85 }, { tags: ['کات‌اوت'] });
SL('آستین آف‌شولدر', 'Off-shoulder sleeve', 'sleeve.setIn', { length: 0.3, capHeight: 0.5 });
SL('آستین تک‌شانه', 'One-shoulder sleeve', 'sleeve.setIn', { length: 0.35, capHeight: 0.6 });
SL('آستین نامتقارن', 'Asymmetric sleeve', 'sleeve.setIn', { length: 0.7 });
SL('آستین جداشونده', 'Detachable sleeve', 'sleeve.setIn', { length: 0.7 }, { tags: ['جداشونده'] });
SL('آستین قابل تبدیل', 'Convertible sleeve', 'sleeve.setIn', { length: 0.85 }, { tags: ['قابل تبدیل'] });
SL('آستین چندلایه', 'Multi-layer sleeve', 'sleeve.flare', { length: 0.8, hemFlare: 0.5 }, { tags: ['لایه'] });
SL('آستین مشبک', 'Mesh sleeve', 'sleeve.setIn', { length: 0.95 }, { fabrics: ['lace-net'] });
SL('آستین توری', 'Lace sleeve', 'sleeve.setIn', { length: 0.9 }, { fabrics: ['lace-net'] });
SL('آستین ترکیبی', 'Combined sleeve', 'sleeve.setIn', { length: 0.75 });
SL('آستین مچی باز', 'Open cuff sleeve', 'sleeve.setIn', { length: 1 }, { requires: ['closure'] });
SL('آستین با برش انگشتی', 'Finger-slit sleeve', 'sleeve.setIn', { length: 1 }, { requires: ['slit'] });
SL('آستین با بند تنظیم‌کننده', 'Adjustable strap sleeve', 'sleeve.setIn', { length: 0.6 }, { requires: ['belt'] });
SL('حلقه‌ای', 'Ring sleeve', 'sleeve.cap', { length: 0.12 });
SL('بدون آستین', 'No sleeve', 'sleeve.sleeveless', { length: 0 });
SL('بال‌مانند', 'Wing sleeve', 'sleeve.cap', { length: 0.14 });
SL('کلاهکی', 'Cap sleeve', 'sleeve.cap', { length: 0.18 });
SL('آستین کوتاه افتاده', 'Flutter sleeve', 'sleeve.cap', { length: 0.22, hemFlare: 0.35 });
SL('آستین تزئینی جداگانه', 'Detachable decorative sleeve', 'sleeve.cap', { length: 0.2 }, { tags: ['جداشونده'] });

// ۵. سرآستین
const CU = (fa, en, pattern, params = {}, extra = {}) =>
  add('cuff', fa, en, { pattern, params, attach: ['sleeveHem'], ...extra });
CU('سرآستین ساده', 'Plain cuff', 'cuff.band', { height: 4 });
CU('سرآستین مردانه', 'Men cuff', 'cuff.band', { height: 6, fold: 1 });
CU('سرآستین کلاسیک پیراهن', 'Classic shirt cuff', 'cuff.band', { height: 6 });
CU('سرآستین فرانسوی', 'French cuff', 'cuff.folded', { height: 7, fold: 1 });
CU('سرآستین دوبل', 'Double cuff', 'cuff.folded', { height: 6, fold: 1 });
CU('سرآستین برگردان', 'Turned-back cuff', 'cuff.folded', { height: 5, fold: 1 });
CU('سرآستین زاویه‌دار', 'Angled cuff', 'cuff.shaped', { height: 5, shape: 0.6 });
CU('سرآستین گرد', 'Round cuff', 'cuff.shaped', { height: 4, shape: 0.8 });
CU('سرآستین نوک‌تیز', 'Pointed cuff', 'cuff.shaped', { height: 4, shape: 0.9 });
CU('سرآستین هلالی', 'Curved cuff', 'cuff.shaped', { height: 4.5, shape: 1 });
CU('سرآستین پهن', 'Wide cuff', 'cuff.band', { height: 8 });
CU('سرآستین باریک', 'Narrow cuff', 'cuff.band', { height: 2.5 });
CU('سرآستین چین‌دار', 'Gathered cuff', 'cuff.elastic', { height: 3, ease: 3 });
CU('سرآستین کشی', 'Elastic cuff', 'cuff.elastic', { height: 3 });
CU('سرآستین دکمه‌دار', 'Buttoned cuff', 'cuff.band', { height: 5 }, { requires: ['closure'] });
CU('سرآستین چنددکمه', 'Multi-button cuff', 'cuff.band', { height: 6 }, { requires: ['closure'] });
CU('سرآستین زیپ‌دار', 'Zipped cuff', 'cuff.band', { height: 5 }, { requires: ['closure'] });
CU('سرآستین شکاف‌دار', 'Slit cuff', 'cuff.band', { height: 5 }, { requires: ['slit'] });
CU('سرآستین دکمه مخفی', 'Hidden-button cuff', 'cuff.band', { height: 5 }, { requires: ['closure'] });
CU('سرآستین بندی', 'Tie cuff', 'cuff.tie', { height: 3 });
CU('سرآستین پاپیونی', 'Bow cuff', 'cuff.tie', { height: 3 });
CU('سرآستین لایه‌ای', 'Layered cuff', 'cuff.shaped', { height: 5 }, { tags: ['لایه'] });
CU('سرآستین گیپوری', 'Guipure cuff', 'cuff.band', { height: 5 }, { fabrics: ['lace-net'] });
CU('سرآستین جداشونده', 'Detachable cuff', 'cuff.band', { height: 5 }, { tags: ['جداشونده'] });
CU('سرآستین نامتقارن', 'Asymmetric cuff', 'cuff.shaped', { height: 5, shape: 0.7 });
CU('سرآستین فانتزی', 'Fantasy cuff', 'cuff.shaped', { height: 7, shape: 0.5 });

// ۶. سرشانه
const SH = (fa, en, pattern, params = {}, extra = {}) =>
  add('shoulder', fa, en, { pattern, params, attach: ['shoulderLine'], ...extra });
SH('سرشانه طبیعی', 'Natural shoulder', 'shoulder.natural', { drop: 4 });
SH('سرشانه افتاده', 'Dropped shoulder', 'shoulder.natural', { drop: 8 });
SH('سرشانه پهن', 'Wide shoulder', 'shoulder.natural', { width: 3 });
SH('سرشانه باریک', 'Narrow shoulder', 'shoulder.natural', { width: -2 });
SH('سرشانه برجسته', 'Raised shoulder', 'shoulder.pad', { pad: 1.5, drop: 2 });
SH('سرشانه اپل‌دار', 'Padded shoulder', 'shoulder.pad', { pad: 2 });
SH('سرشانه بدون اپل', 'Unpadded shoulder', 'shoulder.pad', { pad: 0 });
SH('سرشانه پفی', 'Puff shoulder', 'shoulder.pad', { pad: 1, drop: 1 }, { tags: ['پف'] });
SH('سرشانه چین‌دار', 'Gathered shoulder', 'shoulder.natural', { drop: 3 }, { tags: ['چین'] });
SH('سرشانه رگلان', 'Raglan shoulder', 'shoulder.raglan', { drop: 2 }, { level: 'approx' });
SH('سرشانه کیمونو', 'Kimono shoulder', 'shoulder.kimono', { drop: 0 }, { level: 'approx' });
SH('سرشانه خفاشی', 'Batwing shoulder', 'shoulder.kimono', { drop: 0, extension: 6 }, { level: 'approx' });
SH('سرشانه برش‌دار', 'Seamed shoulder', 'shoulder.natural', { drop: 4 }, { tags: ['برش'] });
SH('سرشانه یک‌طرفه', 'One-sided shoulder', 'shoulder.natural', { drop: 4 });
SH('سرشانه نامتقارن', 'Asymmetric shoulder', 'shoulder.natural', { drop: 5 });
SH('سرشانه لایه‌ای', 'Layered shoulder', 'shoulder.pad', { pad: 1 }, { tags: ['لایه'] });
SH('سرشانه تزئینی', 'Decorative shoulder', 'shoulder.pad', { pad: 1.5 });
SH('سرشانه بنددار', 'Strap shoulder', 'shoulder.natural', { drop: 2 }, { requires: ['belt'] });
SH('سرشانه باز', 'Open shoulder', 'shoulder.off', { drop: 0 });
SH('سرشانه کات‌اوت', 'Cut-out shoulder', 'shoulder.off', { drop: 0 }, { tags: ['کات‌اوت'] });

// ۷. جلوی لباس
const FR = (fa, en, pattern, params = {}, extra = {}) =>
  add('front', fa, en, { pattern, params, attach: ['front'], ...extra });
FR('جلو ساده', 'Plain front', 'front.plain', {});
FR('جلو بسته', 'Closed front', 'front.plain', { opening: 0 });
FR('جلو باز', 'Open front', 'front.open', { opening: 20 });
FR('جلو دکمه‌دار', 'Buttoned front', 'front.button', { buttons: 5, placket: 3 }, { requires: ['closure'] });
FR('جلو دکمه مخفی', 'Hidden button front', 'front.buttonHidden', { buttons: 5, placket: 3 }, { requires: ['closure'] });
FR('جلو دکمه دوبل', 'Double-breasted front', 'front.buttonDouble', { buttons: 6, placket: 4, overlap: 4 }, { requires: ['closure'] });
FR('جلو زیپ‌دار', 'Zipped front', 'front.zip', { opening: 30 }, { requires: ['closure'] });
FR('جلو زیپ مخفی', 'Hidden zip front', 'front.zipHidden', { opening: 30 }, { requires: ['closure'] });
FR('جلو زیپ نمایان', 'Exposed zip front', 'front.zip', { opening: 30 }, { requires: ['closure'] });
FR('جلو یک‌طرفه', 'Single-breasted front', 'front.button', { buttons: 5 }, { requires: ['closure'] });
FR('جلو دوطرفه', 'Double-breasted front', 'front.buttonDouble', { buttons: 6 }, { requires: ['closure'] });
FR('جلو ضربدری', 'Crossover front', 'front.wrap', {});
FR('جلو چپ‌دار', 'Left-over front', 'front.wrap', {});
FR('جلو راست‌دار', 'Right-over front', 'front.wrap', {});
FR('جلو نامتقارن', 'Asymmetric front', 'front.asymmetric', {});
FR('جلو مورب', 'Bias front', 'front.bias', {});
FR('جلو منحنی', 'Curved front', 'front.bias', {});
FR('جلو پیلی‌دار', 'Pleated front', 'front.pleat', {}, { tags: ['پیلی'] });
FR('جلو چین‌دار', 'Gathered front', 'front.drape', {}, { tags: ['چین'] });
FR('جلو ساسون‌دار', 'Darted front', 'front.plain', {}, { tags: ['ساسون'] });
FR('جلو برش عصایی', 'Princess-seam front', 'front.princess', {});
FR('جلو برش پرنسسی', 'Princess front', 'front.princess', {});
FR('جلو برش عمودی', 'Vertical-seam front', 'front.princess', {});
FR('جلو برش افقی', 'Horizontal-seam front', 'front.plain', {}, { tags: ['برش افقی'] });
FR('جلو برش منحنی', 'Curved-seam front', 'front.princess', {});
FR('جلو دراپه', 'Draped front', 'front.drape', {});
FR('جلو گره‌ای', 'Knotted front', 'front.wrap', {});
FR('جلو بندی', 'Tied front', 'front.wrap', { requires: ['belt'] });
FR('جلو چندلایه', 'Layered front', 'front.plain', {}, { tags: ['لایه'] });
FR('جلو دارای پنل تزئینی', 'Panel front', 'front.plain', {}, { tags: ['پنل'] });
FR('جلو دارای تکه‌دوزی', 'Applique front', 'front.plain', {}, { tags: ['تکه‌دوزی'] });
FR('جلو دارای پنل شفاف', 'Sheer panel front', 'front.plain', {}, { fabrics: ['chiffon'] });
FR('جلو با سجاف نمایان', 'Exposed facing front', 'front.plain', {}, { requires: ['facing'] });
FR('جلو با لبه برگردان', 'Turned-edge front', 'front.plain', {}, { requires: ['facing'] });

// ۸. پشت لباس
const BA = (fa, en, pattern, params = {}, extra = {}) =>
  add('back', fa, en, { pattern, params, attach: ['back'], ...extra });
BA('پشت ساده', 'Plain back', 'back.plain', {});
BA('پشت زیپ‌دار', 'Zipped back', 'back.zip', { opening: 30 }, { requires: ['closure'] });
BA('پشت دکمه‌دار', 'Buttoned back', 'back.button', { opening: 25 }, { requires: ['closure'] });
BA('پشت بندی', 'Tied back', 'back.tie', {}, { requires: ['belt'] });
BA('پشت باز', 'Open back', 'back.open', { opening: 24 });
BA('پشت نیمه‌باز', 'Half-open back', 'back.open', { opening: 12 });
BA('پشت هفت', 'V back', 'back.v', { neckDrop: 12 });
BA('پشت گرد', 'Round back', 'back.plain', { neckDrop: 4 });
BA('پشت ضربدری', 'Crossover back', 'back.open', { opening: 18 });
BA('پشت گره‌ای', 'Knotted back', 'back.tie', {});
BA('پشت بنددار', 'Strapped back', 'back.plain', {}, { requires: ['belt'] });
BA('پشت چین‌دار', 'Gathered back', 'back.plain', {}, { tags: ['چین'] });
BA('پشت پیلی‌دار', 'Pleated back', 'back.plain', {}, { tags: ['پیلی'] });
BA('پشت ساسون‌دار', 'Darted back', 'back.plain', {}, { tags: ['ساسون'] });
BA('پشت برش پرنسسی', 'Princess back', 'back.princess', {});
BA('پشت برش عصایی', 'Cane back', 'back.princess', {});
BA('پشت برش عمودی', 'Vertical-seam back', 'back.princess', {});
BA('پشت برش افقی', 'Horizontal-seam back', 'back.plain', {}, { tags: ['برش افقی'] });
BA('پشت برش منحنی', 'Curved-seam back', 'back.princess', {});
BA('پشت چندتکه', 'Multi-piece back', 'back.plain', {}, { tags: ['برش'] });
BA('پشت دارای چاک', 'Vented back', 'back.plain', {}, { requires: ['slit'] });
BA('پشت دارای پنل تزئینی', 'Panel back', 'back.plain', {}, { tags: ['پنل'] });
BA('پشت نامتقارن', 'Asymmetric back', 'back.open', {});
BA('پشت دارای لایه تزئینی', 'Layered back', 'back.plain', {}, { tags: ['لایه'] });
BA('پشت دارای کمربند', 'Belted back', 'back.plain', {}, { requires: ['belt'] });
BA('پشت دارای بند تنظیم', 'Adjustable back', 'back.tie', {}, { requires: ['belt'] });
BA('پشت با پنجره یا کات‌اوت', 'Cut-out back', 'back.open', { opening: 16 }, { tags: ['کات‌اوت'] });
BA('پشت با دنباله', 'Back with train', 'back.plain', {}, { requires: ['skirt'] });
BA('پشت دارای دراپه', 'Draped back', 'back.plain', {}, { tags: ['دراپه'] });

// ۹. کمر
const WA = (fa, en, pattern, params = {}, extra = {}) =>
  add('waist', fa, en, { pattern, params, attach: ['waistLine'], ...extra });
WA('کمر طبیعی', 'Natural waist', 'waist.natural', { drop: 0 });
WA('کمر افتاده', 'Dropped waist', 'waist.natural', { drop: 6 });
WA('کمر بلند', 'Long torso waist', 'waist.natural', { drop: -5 });
WA('کمر امپایر', 'Empire waist', 'waist.natural', { drop: -8 });
WA('کمر بالا', 'High waist', 'waist.natural', { drop: -3 });
WA('کمر پایین', 'Low waist', 'waist.natural', { drop: 8 });
WA('کمر برش‌دار', 'Seamed waist', 'waist.natural', {}, { tags: ['برش'] });
WA('کمر جداگانه', 'Separate waist', 'waist.natural', {}, { tags: ['دوتکه'] });
WA('کمر یک‌تکه', 'One-piece waist', 'waist.natural', {});
WA('کمر پهن', 'Wide waistband', 'waist.band', { height: 8 });
WA('کمر باریک', 'Narrow waistband', 'waist.band', { height: 3 });
WA('کمر کشی', 'Elastic waist', 'waist.elastic', { elastic: 1 });
WA('کمر چین‌دار', 'Gathered waist', 'waist.natural', {}, { tags: ['چین'] });
WA('کمر پیلی‌دار', 'Pleated waist', 'waist.natural', {}, { tags: ['پیلی'] });
WA('کمر چندتکه', 'Multi-piece waist', 'waist.natural', {}, { tags: ['برش'] });
WA('کمر ضربدری', 'Crossover waist', 'waist.natural', { drop: 3 });
WA('کمر نامتقارن', 'Asymmetric waist', 'waist.natural', { drop: 2 });
WA('کمر بندی', 'Tied waist', 'waist.band', {}, { requires: ['belt'] });
WA('کمر کمربنددار', 'Belted waist', 'waist.band', {}, { requires: ['belt'] });
WA('کمر کرستی', 'Corset waist', 'waist.natural', { height: 10 }, { difficulty: 4 });
WA('کمر پپلوم', 'Peplum waist', 'waist.natural', {}, { tags: ['پپلوم'] });
WA('کمر قابل تنظیم', 'Adjustable waist', 'waist.elastic', {});
WA('کمر دارای بند و قزن', 'Buckle waist', 'waist.band', {}, { requires: ['belt'] });
WA('کمر دارای تزئینات', 'Trimmed waist', 'waist.band', {}, { requires: ['trim'] });

// ۱۰. دامن
const SK = (fa, en, pattern, params = {}, extra = {}) =>
  add('skirt', fa, en, { pattern, params, bottomKind: 'skirt', top: false, attach: ['waistLine'], ...extra });
SK('دامن راسته', 'Straight skirt', 'skirt.straight', { flare: 1 });
SK('دامن مدادی', 'Pencil skirt', 'skirt.pencil', { flare: 0.9 });
SK('دامن فون', 'A-line skirt', 'skirt.aline', { flare: 1.6 });
SK('دامن نیم‌کلوش', 'Half-circle skirt', 'skirt.circle', { flare: 2 }, { difficulty: 3 });
SK('دامن تمام‌کلوش', 'Full-circle skirt', 'skirt.circle', { flare: 3, panels: 2 }, { difficulty: 3 });
SK('دامن چهارترک', 'Four-panel skirt', 'skirt.panel', { panels: 4 });
SK('دامن شش‌ترک', 'Six-panel skirt', 'skirt.panel', { panels: 6 });
SK('دامن هشت‌ترک', 'Eight-panel skirt', 'skirt.panel', { panels: 8 });
SK('دامن دوازده‌ترک', 'Twelve-panel skirt', 'skirt.panel', { panels: 12 });
SK('دامن ماهی', 'Mermaid skirt', 'skirt.mermaid', { flare: 2.4 }, { difficulty: 4 });
SK('دامن دم‌ماهی', 'Trumpet skirt', 'skirt.mermaid', { flare: 1.9 }, { difficulty: 3 });
SK('دامن لاله‌ای', 'Tulip skirt', 'skirt.aline', { flare: 1.4 });
SK('دامن پیلی‌دار', 'Pleated skirt', 'skirt.pleated', { flare: 1.5 }, { tags: ['پیلی'] });
SK('دامن پلیسه', 'Knife-pleat skirt', 'skirt.pleated', { flare: 1.6, panels: 8 });
SK('دامن چین‌دار', 'Gathered skirt', 'skirt.aline', { flare: 2.2 });
SK('دامن طبقه‌ای', 'Tiered skirt', 'skirt.tiered', { flare: 2.2 }, { difficulty: 3 });
SK('دامن لایه‌ای', 'Layered skirt', 'skirt.tiered', { flare: 2 }, { tags: ['لایه'] });
SK('دامن نامتقارن', 'Asymmetric skirt', 'skirt.asymmetric', { flare: 1.7 });
SK('دامن حبابی', 'Bubble skirt', 'skirt.bubble', { flare: 1.8 }, { difficulty: 4 });
SK('دامن بادکنکی', 'Balloon skirt', 'skirt.bubble', { flare: 2.1 }, { difficulty: 4 });
SK('دامن دراپه', 'Draped skirt', 'skirt.asymmetric', { flare: 1.8 }, { difficulty: 4 });
SK('دامن چپ‌دار', 'Wrapped skirt', 'skirt.asymmetric', { flare: 1.5 });
SK('دامن پیچشی', 'Twist skirt', 'skirt.asymmetric', { flare: 1.6 });
SK('دامن کلوش نامتقارن', 'Asymmetric circle skirt', 'skirt.circle', { flare: 2.8 }, { difficulty: 4 });
SK('دامن بلند', 'Long skirt', 'skirt.straight', { length: 1.1 });
SK('دامن میدی', 'Midi skirt', 'skirt.aline', { length: 0.9 });
SK('دامن کوتاه', 'Mini skirt', 'skirt.straight', { length: 0.5 });
SK('دامن ماکسی', 'Maxi skirt', 'skirt.aline', { length: 1.2 });
SK('دامن دارای چاک', 'Slit skirt', 'skirt.straight', { slit: 25 }, { requires: ['slit'] });
SK('دامن دارای دنباله', 'Skirt with train', 'skirt.straight', { length: 1.2 }, { tags: ['دنباله'] });
SK('دامن دارای پنل', 'Panelled skirt', 'skirt.panel', { panels: 6 }, { tags: ['پنل'] });
SK('دامن دارای لایه تور', 'Tulle-layer skirt', 'skirt.tiered', { flare: 2.4 }, { fabrics: ['chiffon'] });
SK('دامن دارای آستر', 'Lined skirt', 'skirt.aline', {}, { requires: ['lining'] });

// ۱۱. شلوار
const PA = (fa, en, pattern, params = {}, extra = {}) =>
  add('pants', fa, en, { pattern, params, bottomKind: 'pants', top: false, attach: ['waistLine'], ...extra });
PA('شلوار راسته', 'Straight pants', 'pants.straight', { flare: 1 });
PA('شلوار جذب', 'Fitted pants', 'pants.slim', { flare: 0.85 });
PA('شلوار اسکینی', 'Skinny pants', 'pants.slim', { flare: 0.72 });
PA('شلوار اسلیم', 'Slim pants', 'pants.slim', { flare: 0.85 });
PA('شلوار کلاسیک', 'Classic trousers', 'pants.straight', { flare: 0.95 });
PA('شلوار پارچه‌ای', 'Wool trousers', 'pants.straight', {});
PA('شلوار دمپاگشاد', 'Wide-leg pants', 'pants.wide', { flare: 1.4 });
PA('شلوار بوت‌کات', 'Bootcut pants', 'pants.flare', { flare: 1.15 });
PA('شلوار وایدلگ', 'Wide leg pants', 'pants.wide', { flare: 1.5 });
PA('شلوار پالازو', 'Palazzo pants', 'pants.palazzo', { flare: 1.7 });
PA('شلوار بگ', 'Baggy pants', 'pants.wide', { flare: 1.55 });
PA('شلوار کارگو', 'Cargo pants', 'pants.straight', { flare: 1.2 }, { requires: ['pocket'] });
PA('شلوار پیلی‌دار', 'Pleated pants', 'pants.pleated', { flare: 1.2 }, { tags: ['پیلی'] });
PA('شلوار چین‌دار', 'Gathered pants', 'pants.wide', { flare: 1.35 });
PA('شلوار خمره‌ای', 'Barrel pants', 'pants.wide', { flare: 1.3 }, { difficulty: 4 });
PA('شلوار مخروطی', 'Cone pants', 'pants.wide', { flare: 1.5 });
PA('شلوار سندبادی', 'Cargo jogger', 'pants.jogger', { flare: 0.95 }, { requires: ['pocket'] });
PA('شلوار جاگر', 'Jogger pants', 'pants.jogger', { flare: 0.9 });
PA('شلوار اسلش', 'Slouch pants', 'pants.wide', { flare: 1.35 });
PA('شلوار رکابی', 'Overall legs', 'pants.straight', {});
PA('شلوار پیش‌بندی', 'Bib pants', 'pants.straight', {}, { requires: ['belt'] });
PA('شلوار کمرکش', 'Elastic-waist pants', 'pants.jogger', { flare: 0.95 }, { requires: ['waist'] });
PA('شلوار کمر بلند', 'High-waist pants', 'pants.slim', { rise: 4 });
PA('شلوار فاق بلند', 'Long-rise pants', 'pants.straight', { rise: 5 });
PA('شلوار فاق متوسط', 'Mid-rise pants', 'pants.straight', { rise: 0 });
PA('شلوار فاق کوتاه', 'Low-rise pants', 'pants.straight', { rise: -5 });
PA('شلوار دمپا کشی', 'Elastic-hem pants', 'pants.jogger', { flare: 0.9 });
PA('شلوار دارای چاک', 'Slit pants', 'pants.straight', {}, { requires: ['slit'] });
PA('شلوار دارای زیپ کناری', 'Side-zip pants', 'pants.straight', {}, { requires: ['closure'] });
PA('شلوار دارای زیپ جلو', 'Front-zip pants', 'pants.straight', {}, { requires: ['closure'] });
PA('شلوار دارای بند تنظیم', 'Adjustable pants', 'pants.straight', {}, { requires: ['belt'] });
PA('شلوار دارای پیلی جلو', 'Front-pleat pants', 'pants.pleated', {}, { tags: ['پیلی'] });
PA('شلوار دارای برش تزئینی', 'Seamed pants', 'pants.straight', {}, { tags: ['برش'] });

// ۱۲. شلوارک
const ST = (fa, en, pattern, params = {}, extra = {}) =>
  add('shorts', fa, en, { pattern, params, bottomKind: 'shorts', top: false, attach: ['waistLine'], ...extra });
ST('شلوارک ساده', 'Basic shorts', 'shorts.straight', {});
ST('شلوارک جذب', 'Fitted shorts', 'shorts.straight', { flare: 0.9 });
ST('شلوارک آزاد', 'Loose shorts', 'shorts.straight', { flare: 1.2 });
ST('شلوارک برمودا', 'Bermuda shorts', 'shorts.straight', { length: 0.65 });
ST('شلوارک ورزشی', 'Sport shorts', 'shorts.straight', { flare: 1.1 });
ST('شلوارک کارگو', 'Cargo shorts', 'shorts.straight', { flare: 1.15 }, { requires: ['pocket'] });
ST('شلوارک پیلی‌دار', 'Pleated shorts', 'shorts.straight', { flare: 1.15 }, { tags: ['پیلی'] });
ST('شلوارک چین‌دار', 'Gathered shorts', 'shorts.straight', { flare: 1.25 });
ST('شلوارک دامن‌نما', 'Skort', 'shorts.straight', { flare: 1.35 }, { difficulty: 3 });
ST('شلوارک کمرکش', 'Elastic-waist shorts', 'shorts.straight', {}, { requires: ['waist'] });
ST('شلوارک کمربنددار', 'Belted shorts', 'shorts.straight', {}, { requires: ['belt'] });
ST('شلوارک دارای لایه', 'Layered shorts', 'shorts.straight', {}, { tags: ['لایه'] });
ST('شلوارک دارای جیب‌های متنوع', 'Multi-pocket shorts', 'shorts.straight', {}, { requires: ['pocket'] });

// ۱۳. انواع لباس بالاتنه
const GA = (fa, en, params = {}, extra = {}) =>
  add('garment', fa, en, { pattern: 'garment.top', params, top: true, ...extra });
GA('پیراهن مردانه', 'Men shirt', { length: 1.05 }, { tags: ['shirt'] });
GA('پیراهن زنانه', 'Women blouse', { length: 1 }, { tags: ['blouse'] });
GA('شومیز', 'Blouse', { length: 1 });
GA('بلوز', 'Blouse casual', { length: 0.85 });
GA('تونیک', 'Tunic', { length: 1.1 });
GA('مانتو', 'Manteau', { length: 1.35 });
GA('کت', 'Jacket', { length: 1.05 }, { bustEase: 10 });
GA('کت کوتاه', 'Cropped jacket', { length: 0.8 }, { bustEase: 10 });
GA('کت بلند', 'Long jacket', { length: 1.25 }, { bustEase: 12 });
GA('پالتو', 'Coat', { length: 1.45 }, { bustEase: 16 });
GA('بارانی', 'Trench coat', { length: 1.4 }, { bustEase: 14 }, { requires: ['closure'] });
GA('جلیقه', 'Vest', { length: 1 }, { bustEase: 3 });
GA('سارافون', 'Sundress', { length: 1 }, { bottomKind: 'skirt' }, { requires: ['skirt'] });
GA('پیراهن مجلسی', 'Evening dress', { length: 1.2 }, { bottomKind: 'skirt' }, { difficulty: 4 });
GA('لباس شب', 'Gown', { length: 1.35 }, { bottomKind: 'skirt' }, { difficulty: 4 });
GA('لباس عروس', 'Wedding gown', { length: 1.4 }, { bottomKind: 'skirt' }, { difficulty: 5 });
GA('لباس فرم', 'Uniform', { length: 1.05 });
GA('لباس کودک', 'Kids wear', { length: 0.8 });
GA('لباس راحتی', 'Loungewear', { length: 1 }, { bustEase: 12 });
GA('لباس ورزشی', 'Sportswear', { length: 0.85 }, { bustEase: 8 });
GA('لباس سنتی', 'Traditional wear', { length: 1.15 }, { bottomKind: 'skirt' }, { requires: ['traditional'] });
GA('لباس محلی', 'Regional dress', { length: 1.15 }, { bottomKind: 'skirt' }, { requires: ['traditional'] });
GA('لباس کار', 'Workwear', { length: 1.1 }, { bustEase: 12 });
GA('سرهمی', 'Jumpsuit', { length: 1.2 }, { bottomKind: 'pants' }, { requires: ['pants'] });
GA('اورال', 'Overall', { length: 1.2 }, { bottomKind: 'pants' }, { requires: ['pants'] });
GA('رامپر', 'Romper', { length: 0.8 }, { bottomKind: 'shorts' }, { requires: ['shorts'] });
GA('لباس چندتکه', 'Separates', { length: 1 }, { bottomKind: 'skirt' });

// ۱۴. جیب
const PO = (fa, en, pattern, params = {}, extra = {}) =>
  add('pocket', fa, en, { pattern, params, attach: ['surface'], ...extra });
PO('جیب روکار', 'Patch pocket', 'pocket.patch', {});
PO('جیب پاکتی', 'Bellows pocket', 'pocket.patch', { depth: 3 });
PO('جیب وصله‌ای', 'Applied pocket', 'pocket.patch', {});
PO('جیب فیلتابی', 'Single welt pocket', 'pocket.welt', { width: 14 });
PO('جیب تک‌فیلتاب', 'Single welt', 'pocket.welt', {});
PO('جیب دوفیلتاب', 'Double welt', 'pocket.welt', { height: 2 });
PO('جیب مخفی', 'Hidden pocket', 'pocket.hidden', {});
PO('جیب درزدار', 'In-seam pocket', 'pocket.inseam', { height: 16 });
PO('جیب مورب', 'Slant pocket', 'pocket.inseam', { angle: 20 });
PO('جیب اریب', 'Diagonal pocket', 'pocket.inseam', { angle: 30 });
PO('جیب سینه', 'Chest pocket', 'pocket.patch', { width: 10, height: 11 });
PO('جیب بغل', 'Side pocket', 'pocket.inseam', {});
PO('جیب داخلی', 'Inside pocket', 'pocket.patch', { width: 12 });
PO('جیب زیپ‌دار', 'Zip pocket', 'pocket.welt', {}, { requires: ['closure'] });
PO('جیب دکمه‌دار', 'Buttoned pocket', 'pocket.flap', {}, { requires: ['closure'] });
PO('جیب منحنی', 'Curved pocket', 'pocket.curved', { width: 14 });
PO('جیب گرد', 'Round pocket', 'pocket.curved', {});
PO('جیب مثلثی', 'Triangle pocket', 'pocket.patch', { angle: 30 });
PO('جیب چندبخشی', 'Multi-piece pocket', 'pocket.patch', { depth: 2 });
PO('جیب کارگو', 'Cargo pocket', 'pocket.patch', { width: 14, height: 18, depth: 3 });
PO('جیب تزئینی', 'Decorative pocket', 'pocket.patch', {});
PO('جیب چین‌دار', 'Gathered pocket', 'pocket.patch', {});
PO('جیب لایه‌ای', 'Layered pocket', 'pocket.patch', {}, { tags: ['لایه'] });
PO('جیب مخفی در درز', 'Hidden in-seam pocket', 'pocket.hidden', {});

// ۱۵. بسته‌شدن
const CL = (fa, en, pattern, params = {}, extra = {}) =>
  add('closure', fa, en, { pattern, params, attach: ['openingLine'], ...extra });
CL('دکمه معمولی', 'Plain button', 'closure.button', { spacing: 8 });
CL('دکمه پایه‌دار', 'Shank button', 'closure.button', { spacing: 8 });
CL('دکمه تخت', 'Flat button', 'closure.button', { spacing: 8 });
CL('دکمه فشاری', 'Snap button', 'closure.button', { spacing: 8 });
CL('دکمه مخفی', 'Hidden button', 'closure.buttonHidden', { spacing: 9 });
CL('دکمه تزئینی', 'Decorative button', 'closure.button', { spacing: 6 });
CL('دکمه سردست', 'Cuff button', 'closure.button', { spacing: 4, length: 8 });
CL('قزن', 'Hook and bar', 'closure.button', { spacing: 6 });
CL('قلاب', 'Hook and eye', 'closure.button', { spacing: 5 });
CL('بست', 'Fastener', 'closure.button', { spacing: 7 });
CL('بند و گره', 'Tie closure', 'closure.tie', { length: 60 });
CL('دکمه دوبل', 'Double-breasted buttons', 'closure.buttonDouble', { spacing: 10, width: 4 });
CL('دکمه چندردیفه', 'Multi-row buttons', 'closure.buttonDouble', { spacing: 11 });
CL('زیپ معمولی', 'Regular zip', 'closure.zip', { length: 25 });
CL('زیپ مخفی', 'Invisible zip', 'closure.zipHidden', { length: 22, hidden: 1 });
CL('زیپ جداشونده', 'Detachable zip', 'closure.zip', { length: 30 }, { tags: ['جداشونده'] });
CL('زیپ دوطرفه', 'Two-way zip', 'closure.zip', { length: 40 });
CL('زیپ یک‌طرفه', 'One-way zip', 'closure.zip', { length: 30 });
CL('زیپ فلزی', 'Metal zip', 'closure.zip', { length: 25 });
CL('زیپ پلاستیکی', 'Plastic zip', 'closure.zip', { length: 25 });
CL('زیپ تزئینی', 'Decorative zip', 'closure.zip', { length: 30 });
CL('زیپ جلو', 'Front zip', 'closure.zip', { length: 40 });
CL('زیپ پشت', 'Back zip', 'closure.zipHidden', { length: 30 });
CL('زیپ کناری', 'Side zip', 'closure.zipHidden', { length: 22 });
CL('زیپ آستین', 'Sleeve zip', 'closure.zip', { length: 18 });
CL('زیپ جیب', 'Pocket zip', 'closure.zip', { length: 12 });
CL('بند و پاپیون', 'Bow tie closure', 'closure.tie', { length: 70 });
CL('سگک', 'Buckle', 'closure.tie', { length: 12 });
CL('کمربند', 'Belt closure', 'closure.tie', { length: 90 });
CL('قفل تزئینی', 'Decorative clasp', 'closure.button', {});
CL('چسب پارچه‌ای', 'Fabric adhesive closure', 'closure.button', {});
CL('بست مغناطیسی', 'Magnetic closure', 'closure.button', {});
CL('گیره', 'Clip', 'closure.button', {});
CL('قزن و حلقه', 'Hook and ring', 'closure.button', {});
CL('بند قابل تنظیم', 'Adjustable tie', 'closure.tie', { length: 55 });

// ۱۶. سجاف و پرداخت لبه
const FA = (fa, en, pattern = 'facing.strip', params = {}, extra = {}) =>
  add('facing', fa, en, { pattern, params, attach: ['edge'], ...extra });
FA('سجاف یقه', 'Collar facing', 'facing.strip', { width: 3 });
FA('سجاف حلقه آستین', 'Armhole facing', 'facing.strip', { width: 3 }, { attach: ['armhole'] });
FA('سجاف جلو', 'Front facing', 'facing.strip', { width: 4 });
FA('سجاف پشت', 'Back facing', 'facing.strip', { width: 3 });
FA('سجاف پایین لباس', 'Hem facing', 'facing.strip', { width: 4 }, { attach: ['hem'] });
FA('سجاف داخلی', 'Inner facing', 'facing.strip', { width: 3 });
FA('سجاف نمایان', 'Exposed facing', 'facing.strip', { width: 4 });
FA('سجاف یک‌تکه', 'One-piece facing', 'facing.strip', { width: 3 });
FA('سجاف چندتکه', 'Multi-piece facing', 'facing.strip', { width: 3 }, { tags: ['برش'] });
FA('سجاف منحنی', 'Curved facing', 'facing.strip', { width: 3, shape: 0.7 });
FA('سجاف زاویه‌دار', 'Angled facing', 'facing.strip', { width: 3, shape: 0.5 });
FA('نوار اریب', 'Bias binding', 'facing.bias', { width: 3 });
FA('نوار مغزی', 'Piping', 'facing.bias', { width: 1.2 });
FA('لبه برگردان', 'Turned edge', 'facing.strip', { width: 2 });
FA('لبه دوبل', 'Double edge', 'facing.strip', { width: 4 });
FA('لبه باریک‌دوزی', 'Narrow hem', 'facing.strip', { width: 1 });
FA('لبه پاک‌دوزی', 'Clean-finished edge', 'facing.strip', { width: 0.7 });
FA('لبه نواردوزی', 'Banded edge', 'facing.bias', { width: 2 });
FA('لبه کش‌دوزی', 'Elastic edge', 'facing.strip', { width: 2.5 });
FA('لبه گیپوری', 'Guipure edge', 'facing.bias', { width: 3 }, { fabrics: ['lace-net'] });
FA('لبه تور', 'Net edge', 'facing.bias', { width: 3 }, { fabrics: ['lace-net'] });
FA('لبه چین‌دار', 'Ruffled edge', 'facing.strip', { width: 3 }, { tags: ['چین'] });

// ۱۷. ساسون، برش و فرم‌دهی
const SP = (fa, en, pattern, params = {}, extra = {}) =>
  add('shaping', fa, en, { pattern, params, attach: ['surface'], ...extra });
SP('ساسون سینه', 'Bust dart', 'shaping.dart', { intake: 3, position: 0.5 });
SP('ساسون کمر', 'Waist dart', 'shaping.dart', { intake: 3.5, position: 0.5 });
SP('ساسون سرشانه', 'Shoulder dart', 'shaping.dart', { intake: 2.5, position: 0.5 });
SP('ساسون گردن', 'Neck dart', 'shaping.dart', { intake: 2, position: 0.5 });
SP('ساسون حلقه آستین', 'Armhole dart', 'shaping.dart', { intake: 2.5, position: 0.5 });
SP('ساسون آرنج', 'Elbow dart', 'shaping.dart', { intake: 2, position: 0.5 });
SP('ساسون باسن', 'Hip dart', 'shaping.dart', { intake: 3, position: 0.5 });
SP('ساسون انتقال‌یافته', 'Transferred dart', 'shaping.dart', { shift: 3 });
SP('ساسون ترکیبی', 'Combined dart', 'shaping.dart', { intake: 5 });
SP('ساسون دوگانه', 'Double dart', 'shaping.dart', { intake: 6 });
SP('برش عصایی', 'Cane seam', 'shaping.princess', {});
SP('برش پرنسسی', 'Princess seam', 'shaping.princess', {});
SP('برش فرانسوی', 'French seam', 'shaping.princess', {});
SP('برش عمودی', 'Vertical seam', 'shaping.princess', {});
SP('برش افقی', 'Horizontal seam', 'shaping.dart', {});
SP('برش مورب', 'Diagonal seam', 'shaping.princess', {});
SP('برش منحنی', 'Curved seam', 'shaping.princess', {});
SP('برش کمر', 'Waist seam', 'shaping.dart', { position: 0.5 });
SP('برش زیر سینه', 'Under-bust seam', 'shaping.dart', { position: 0.6 });
SP('برش سرشانه', 'Shoulder seam', 'shaping.dart', { position: 0.5 });
SP('برش حلقه', 'Armhole seam', 'shaping.dart', { position: 0.5 });
SP('برش پهلو', 'Side seam', 'shaping.dart', { position: 0.5 });
SP('برش چندتکه', 'Multi-piece seam', 'shaping.princess', {});
SP('برش ترکیبی', 'Combined seam', 'shaping.princess', {});
SP('پیلی یک‌طرفه', 'Knife pleat', 'shaping.pleat', {});
SP('پیلی دوطرفه', 'Box pleat', 'shaping.pleat', {});
SP('پیلی معکوس', 'Inverted pleat', 'shaping.pleat', {});
SP('پیلی جعبه‌ای', 'Box pleat variant', 'shaping.pleat', {});
SP('پیلی چاقویی', 'Accordion pleat', 'shaping.pleat', {});
SP('چین ساده', 'Simple gather', 'shaping.gather', {});
SP('چین ریز', 'Fine gather', 'shaping.gather', { density: 0.8 });
SP('چین درشت', 'Deep gather', 'shaping.gather', { density: 0.3 });
SP('چین چندردیفه', 'Multi-row gather', 'shaping.gather', {});
SP('دراپه', 'Drape', 'shaping.drape', {});
SP('گره', 'Knot', 'shaping.drape', {});
SP('پیچش', 'Twist', 'shaping.drape', {});
SP('جمع‌شدگی', 'Shrinkage shaping', 'shaping.gather', {});
SP('کلوش', 'Flare', 'shaping.flare', {});
SP('پنس و انتقال حجم', 'Dart volume transfer', 'shaping.dart', {});

// ۱۸. چاک و شکاف
const SI = (fa, en, params = {}, extra = {}) =>
  add('slit', fa, en, { pattern: 'slit.vent', params, attach: ['hem'], ...extra });
SI('چاک پشت', 'Back vent', { length: 22 });
SI('چاک جلو', 'Front slit', { length: 20 });
SI('چاک پهلو', 'Side slit', { length: 16 });
SI('چاک آستین', 'Sleeve vent', { length: 10 });
SI('چاک دامن', 'Skirt slit', { length: 25 });
SI('چاک بلند', 'Long vent', { length: 40 });
SI('چاک کوتاه', 'Short vent', { length: 8 });
SI('چاک دوبل', 'Double vent', { length: 24 });
SI('شکاف تزئینی', 'Decorative slit', { length: 14, width: 1 });
SI('شکاف دکمه‌دار', 'Buttoned slit', { length: 18 }, { requires: ['closure'] });
SI('شکاف زیپ‌دار', 'Zipped slit', { length: 18 }, { requires: ['closure'] });
SI('کات‌اوت هندسی', 'Geometric cut-out', { length: 12, width: 3 });
SI('کات‌اوت منحنی', 'Curved cut-out', { length: 12, width: 2 });
SI('پنجره‌ای', 'Window cut-out', { length: 10, width: 6 });
SI('برش باز نامتقارن', 'Asymmetric opening', { length: 20 });

// ۱۹. کمربند، بند و تنظیم
const BE = (fa, en, params = {}, extra = {}) =>
  add('belt', fa, en, { pattern: 'belt.strip', params, attach: ['waistLine'], ...extra });
BE('کمربند پارچه‌ای', 'Fabric belt', { width: 4 });
BE('کمربند جداشونده', 'Detachable belt', { width: 4 }, { tags: ['جداشونده'] });
BE('کمربند ثابت', 'Fixed belt', { width: 4 });
BE('کمربند پهن', 'Wide belt', { width: 8 });
BE('کمربند باریک', 'Narrow belt', { width: 2 });
BE('کمربند چندلایه', 'Layered belt', { width: 5 }, { tags: ['لایه'] });
BE('کمربند گره‌ای', 'Knotted belt', { width: 3 });
BE('کمربند سگک‌دار', 'Buckled belt', { width: 4, buckle: 1 });
BE('بند تنظیم کمر', 'Waist adjuster', { width: 2.5 });
BE('بند تنظیم آستین', 'Sleeve adjuster', { width: 2 });
BE('بند شانه', 'Shoulder strap', { width: 2.5 });
BE('بند تزئینی', 'Decorative strap', { width: 3 });
BE('بندینک', 'Bandeau strap', { width: 2 });
BE('حلقه کمربند', 'Belt loop', { width: 1.2 });
BE('بند ضربدری', 'Crossover strap', { width: 2.5 });
BE('بند قابل تنظیم', 'Adjustable strap', { width: 2.5 });

// ۲۰. تزئینات
const TR = (fa, en, pattern = 'trim.strip', params = {}, extra = {}) =>
  add('trim', fa, en, { pattern, params, attach: ['surface'], ...extra });
TR('رافل', 'Ruffle', 'trim.ruffle', { width: 8 }, { difficulty: 3 });
TR('چین تزئینی', 'Decorative gather', 'trim.ruffle', { width: 6 });
TR('نوار تزئینی', 'Decorative band', 'trim.strip', { width: 3 });
TR('مغزی‌دوزی', 'Piping trim', 'trim.strip', { width: 1.2 });
TR('پیپینگ', 'Piping', 'trim.strip', { width: 1 });
TR('تکه‌دوزی', 'Applique', 'trim.patch', { width: 6 });
TR('اپلیکه', 'Applique detail', 'trim.patch', { width: 5 });
TR('گلدوزی', 'Embroidery', 'trim.strip', { width: 5 });
TR('گیپور', 'Guipure trim', 'trim.strip', { width: 4 }, { fabrics: ['lace-net'] });
TR('تور', 'Net trim', 'trim.strip', { width: 6 }, { fabrics: ['lace-net'] });
TR('دانتل', 'Dentelle', 'trim.strip', { width: 5 }, { fabrics: ['lace-net'] });
TR('منجوق‌دوزی', 'Beadwork', 'trim.strip', { density: 0.8, width: 3 });
TR('پولک‌دوزی', 'Sequins', 'trim.strip', { density: 0.9, width: 3 });
TR('سنگ‌دوزی', 'Stone embellishment', 'trim.strip', { density: 0.7, width: 3 });
TR('نوار دوزی', 'Tape trim', 'trim.strip', { width: 2 });
TR('حاشیه‌دوزی', 'Border trim', 'trim.strip', { width: 4 });
TR('منگوله', 'Tassel', 'trim.tassel', { width: 3 });
TR('شرابه', 'Fringe', 'trim.tassel', { width: 5 });
TR('پاپیون', 'Bow', 'trim.bow', { width: 4 });
TR('گل پارچه‌ای', 'Fabric flower', 'trim.patch', { width: 4 });
TR('پلت‌های تزئینی', 'Decorative pleats', 'trim.ruffle', { width: 6 });
TR('لایه‌های شفاف', 'Sheer layers', 'trim.strip', { layers: 2 }, { fabrics: ['chiffon'] });
TR('پنل‌های رنگی', 'Colour panels', 'trim.patch', { width: 8 });
TR('ترکیب چند نوع پارچه', 'Mixed fabrics', 'trim.patch', { width: 8 });
TR('تزئینات قابل جداسازی', 'Detachable trims', 'trim.strip', { width: 4 }, { tags: ['جداشونده'] });

// ۲۱. لایه‌های داخلی
const LI = (fa, en, pattern = 'lining.panel', params = {}, extra = {}) =>
  add('lining', fa, en, { pattern, params, attach: ['inside'], ...extra });
LI('آستر کامل', 'Full lining', 'lining.panel', { coverage: 1 });
LI('آستر نیمه', 'Half lining', 'lining.panel', { coverage: 0.5 });
LI('آستر بالاتنه', 'Bodice lining', 'lining.panel', { coverage: 0.6 }, { top: true });
LI('آستر آستین', 'Sleeve lining', 'lining.panel', {}, { requires: ['sleeve'] });
LI('آستر دامن', 'Skirt lining', 'lining.panel', {}, { bottomKind: 'skirt', top: false });
LI('آستر شلوار', 'Pants lining', 'lining.panel', {}, { bottomKind: 'pants', top: false });
LI('لایی چسب', 'Fusible interfacing', 'lining.interfacing', { coverage: 0.6 });
LI('لایی پارچه‌ای', 'Sew-in interfacing', 'lining.interfacing', { coverage: 0.5 });
LI('لایی مویی', 'Hair canvas', 'lining.interfacing', { coverage: 0.3 }, { top: true });
LI('اپل', 'Shoulder pad', 'lining.pad', {}, { requires: ['shoulder'] });
LI('لایه تقویتی', 'Reinforcement layer', 'lining.interfacing', { coverage: 0.4 });
LI('نوار تثبیت', 'Stabilising tape', 'lining.interfacing', { coverage: 0.2 });
LI('نوار اریب داخلی', 'Inner bias tape', 'lining.interfacing', { coverage: 0.2 });
LI('نوار لبه', 'Edge tape', 'lining.interfacing', { coverage: 0.2 });
LI('پارچه محافظ', 'Underlining', 'lining.panel', { coverage: 0.8 });
LI('لایه حجیم‌کننده', 'Volume layer', 'lining.panel', { volume: 1 });
LI('زیرسازی لباس مجلسی', 'Gown understructure', 'lining.panel', { coverage: 0.9, volume: 0.8 }, { difficulty: 4 });

// ۲۲. کلاه، هود و متصل‌ها
const HO = (fa, en, pattern = 'hood.twoPiece', params = {}, extra = {}) =>
  add('hood', fa, en, { pattern, params, attach: ['neckLine'], ...extra });
HO('کلاه سرخود', 'Attached hat', 'hood.onePiece', {});
HO('کلاه جداشونده', 'Detachable hat', 'hood.onePiece', {}, { tags: ['جداشونده'] });
HO('هود ساده', 'Simple hood', 'hood.onePiece', {});
HO('هود دوتکه', 'Two-piece hood', 'hood.twoPiece', {});
HO('هود چندتکه', 'Multi-piece hood', 'hood.twoPiece', {});
HO('هود بنددار', 'Hood with drawstring', 'hood.onePiece', {}, { requires: ['belt'] });
HO('هود آستر‌دار', 'Lined hood', 'hood.twoPiece', {}, { requires: ['lining'] });
HO('یقه هودی', 'Hoodie collar', 'hood.onePiece', {});
HO('نقاب', 'Face mask', 'hood.mask', {});
HO('گوش‌گیر پارچه‌ای', 'Fabric earmuffs', 'hood.mask', {});
HO('محافظ گردن', 'Neck warmer', 'hood.mask', {});
HO('یقه کلاه‌دار', 'Hooded collar', 'collar.hooded', {});
HO('شنل متصل', 'Attached cape', 'hood.cape', {});
HO('شنل جداشونده', 'Detachable cape', 'hood.cape', {}, { tags: ['جداشونده'] });

// ۲۳. چندلایه و ترکیبی
const LA = (fa, en, params = {}, extra = {}) =>
  add('layer', fa, en, { pattern: 'layer.panels', params, attach: ['body'], ...extra });
LA('بالاتنه و دامن جداگانه', 'Separate bodice and skirt', { panels: 2 });
LA('لباس چندلایه', 'Layered dress', { panels: 2 });
LA('لباس رویی و زیرین', 'Over and under layer', { panels: 2 });
LA('کت و جلیقه ترکیبی', 'Jacket and vest combo', { panels: 2 });
LA('دامن روی شلوار', 'Skirt over pants', { panels: 2 });
LA('پیراهن چندتکه', 'Multi-piece dress', { panels: 3 });
LA('آستین جداشونده', 'Detachable sleeve layer', { panels: 2 });
LA('یقه جداشونده', 'Detachable collar layer', { panels: 2 });
LA('دنباله جداشونده', 'Detachable train', { panels: 2 });
LA('دامن قابل تبدیل', 'Convertible skirt', { panels: 2 });
LA('لباس چندحالته', 'Convertible garment', { panels: 3 });
LA('لباس دوطرفه', 'Reversible garment', { panels: 2 });
LA('لباس با قطعات قابل تعویض', 'Swappable parts garment', { panels: 4 });

// ۲۴. پوشاک سنتی
const TU = (fa, en, params = {}, extra = {}) =>
  add('traditional', fa, en, { pattern: 'traditional.robe', params, attach: ['body'], ...extra });
TU('قبا', 'Qaba', { length: 1.2, flare: 1.4, sleeveWidth: 1.4 }, { difficulty: 4 });
TU('عبا', 'Aba', { length: 1.3, flare: 1.6, sleeveWidth: 1.8 }, { difficulty: 4 });
TU('جُبه', 'Jubba', { length: 1.15, flare: 1.35, sleeveWidth: 1.3 }, { difficulty: 4 });
TU('تن‌پوش سنتی', 'Traditional tunic', { length: 1.05, flare: 1.2, sleeveWidth: 1.2 });
TU('لباس محلی ایرانی', 'Iranian regional dress', { length: 1.2, flare: 2, sleeveWidth: 1.5 }, { difficulty: 4 });
TU('پوشاک کردی', 'Kurdish dress', { length: 1.25, flare: 2.1, sleeveWidth: 1.4 }, { difficulty: 4 });
TU('پوشاک لری', 'Lori dress', { length: 1.25, flare: 2.2, sleeveWidth: 1.5 }, { difficulty: 4 });
TU('پوشاک بلوچی', 'Balochi dress', { length: 1.25, flare: 2, sleeveWidth: 1.6 }, { difficulty: 4 });
TU('پوشاک ترکمنی', 'Turkmen dress', { length: 1.2, flare: 1.9, sleeveWidth: 1.5 }, { difficulty: 4 });
TU('پوشاک قشقایی', 'Qashqai dress', { length: 1.25, flare: 2.1, sleeveWidth: 1.5 }, { difficulty: 4 });
TU('پوشاک گیلکی و مازندرانی', 'Gilan/Mazandaran dress', { length: 1.15, flare: 1.8, sleeveWidth: 1.3 });
TU('پوشاک عربی', 'Arabic dress', { length: 1.3, flare: 1.5, sleeveWidth: 1.7 }, { difficulty: 4 });
TU('پوشاک عثمانی', 'Ottoman dress', { length: 1.2, flare: 1.7, sleeveWidth: 1.4 }, { difficulty: 4 });
TU('پوشاک سنتی آسیایی', 'Asian traditional dress', { length: 1.2, flare: 1.4, sleeveWidth: 1.5 }, { difficulty: 4 });
TU('پوشاک سنتی اروپایی', 'European traditional dress', { length: 1.15, flare: 1.5, sleeveWidth: 1.2 });

export const LIBRARY = LIB;
export const LIBRARY_MAP = Object.fromEntries(LIB.map((it) => [it.id, it]));

export function byCategory(cat) {
  return LIB.filter((it) => it.cat === cat);
}

export function itemById(id) {
  return LIBRARY_MAP[id] || null;
}

export function searchLibrary(query, filters = {}) {
  const q = String(query || '').trim().toLowerCase();
  return LIB.filter((it) => {
    if (filters.cat && it.cat !== filters.cat) return false;
    if (filters.difficulty && it.difficulty > filters.difficulty) return false;
    if (filters.tag && !it.tags.includes(filters.tag)) return false;
    if (!q) return true;
    return it.fa.toLowerCase().includes(q) || it.en.toLowerCase().includes(q)
      || it.id.toLowerCase().includes(q) || it.tags.some((t) => t.includes(q));
  });
}

// افزودن جزء جدید (کتابخانه شخصی) — همان ساختار، بدون تغییر در هسته
const CUSTOM_KEY = 'clothstudio.customComponents';

export function customComponents() {
  try {
    const raw = localStorage.getItem(CUSTOM_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    return [];
  }
}

export function saveCustomComponent(def) {
  counter += 1;
  const list = customComponents();
  const id = `custom.${slugify(def.en || def.fa) || 'item'}-${counter}`;
  const base = CATEGORY_PARAMS[def.cat] || {};
  const params = {};
  for (const key of Object.keys(base)) params[key] = { ...base[key] };
  const given = def.params || {};
  for (const key of Object.keys(given)) {
    const v = given[key];
    params[key] = params[key] ? { ...params[key], def: v } : v;
  }
  const merged = {
    ...def, id, custom: true, level: 'full',
    params,
    fa: def.fa || 'جزء جدید', en: def.en || 'Custom part',
  };
  list.push(merged);
  localStorage.setItem(CUSTOM_KEY, JSON.stringify(list));
  LIB.push(merged);
  LIBRARY_MAP[id] = merged;
  return merged;
}

export function loadCustomComponents() {
  for (const def of customComponents()) {
    if (!LIBRARY_MAP[def.id]) {
      LIB.push(def);
      LIBRARY_MAP[def.id] = def;
    }
  }
}
