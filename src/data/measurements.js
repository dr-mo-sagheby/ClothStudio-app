// سیستم اندازه‌گیری و سایزبندی
// همه اندازه‌ها بر حسب سانتی‌متر هستند.

export const FIELDS = [
  { key: 'bust', fa: 'دور سینه', en: 'Bust', min: 60, max: 150 },
  { key: 'underBust', fa: 'دور زیر سینه', en: 'Under bust', min: 50, max: 140 },
  { key: 'waist', fa: 'دور کمر', en: 'Waist', min: 45, max: 145 },
  { key: 'hip', fa: 'دور باسن', en: 'Hip', min: 65, max: 165 },
  { key: 'neck', fa: 'دور گردن', en: 'Neck', min: 25, max: 55 },
  { key: 'shoulder', fa: 'عرض سرشانه', en: 'Shoulder width', min: 28, max: 58 },
  { key: 'backLength', fa: 'قد کمر پشت', en: 'Back length', min: 30, max: 55 },
  { key: 'frontLength', fa: 'قد کمر جلو', en: 'Front length', min: 30, max: 58 },
  { key: 'bustHeight', fa: 'قد سینه', en: 'Bust height', min: 18, max: 38 },
  { key: 'apexGap', fa: 'فاصله سینه‌ها', en: 'Apex gap', min: 12, max: 28 },
  { key: 'armLength', fa: 'طول بازو', en: 'Arm length', min: 45, max: 72 },
  { key: 'bicep', fa: 'دور بازو', en: 'Bicep', min: 20, max: 50 },
  { key: 'elbow', fa: 'دور آرنج', en: 'Elbow', min: 18, max: 45 },
  { key: 'wrist', fa: 'دور مچ', en: 'Wrist', min: 12, max: 25 },
  { key: 'thigh', fa: 'دور ران', en: 'Thigh', min: 40, max: 90 },
  { key: 'knee', fa: 'دور زانو', en: 'Knee', min: 28, max: 65 },
  { key: 'calf', fa: 'دور ساق', en: 'Calf', min: 25, max: 60 },
  { key: 'ankle', fa: 'دور مچ پا', en: 'Ankle', min: 18, max: 40 },
  { key: 'inseam', fa: 'قد فاق', en: 'Inseam', min: 60, max: 95 },
  { key: 'skirtLength', fa: 'قد دامن', en: 'Skirt length', min: 30, max: 110 },
  { key: 'pantsLength', fa: 'قد شلوار', en: 'Pants length', min: 60, max: 118 },
  { key: 'height', fa: 'قد کل', en: 'Height', min: 135, max: 200 },
];

export const FIELD_MAP = Object.fromEntries(FIELDS.map((f) => [f.key, f]));

export const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

// جدول سایزبندی استاندارد (زنانه)
export const SIZE_CHART = {
  XS: { bust: 80, underBust: 68, waist: 62, hip: 86, neck: 33, shoulder: 37, backLength: 38,
    frontLength: 40, bustHeight: 23.5, apexGap: 16, armLength: 56, bicep: 26, elbow: 24, wrist: 15,
    thigh: 50, knee: 34, calf: 33, ankle: 21, inseam: 74, skirtLength: 58, pantsLength: 100, height: 158 },
  S: { bust: 84, underBust: 72, waist: 66, hip: 90, neck: 34, shoulder: 38, backLength: 38.5,
    frontLength: 40.5, bustHeight: 24, apexGap: 16.5, armLength: 57, bicep: 27, elbow: 25, wrist: 15.3,
    thigh: 52, knee: 35, calf: 34, ankle: 21.5, inseam: 75, skirtLength: 59, pantsLength: 101, height: 160 },
  M: { bust: 88, underBust: 76, waist: 70, hip: 94, neck: 35, shoulder: 39, backLength: 39,
    frontLength: 41, bustHeight: 25, apexGap: 17, armLength: 58, bicep: 28, elbow: 26, wrist: 15.7,
    thigh: 54, knee: 36, calf: 35, ankle: 22, inseam: 76, skirtLength: 60, pantsLength: 103, height: 164 },
  L: { bust: 94, underBust: 82, waist: 76, hip: 100, neck: 36, shoulder: 40.5, backLength: 39.5,
    frontLength: 41.7, bustHeight: 26, apexGap: 17.7, armLength: 59, bicep: 30, elbow: 28, wrist: 16.2,
    thigh: 57, knee: 38, calf: 37, ankle: 23, inseam: 77, skirtLength: 60.5, pantsLength: 104, height: 166 },
  XL: { bust: 100, underBust: 88, waist: 82, hip: 106, neck: 37.5, shoulder: 42, backLength: 40,
    frontLength: 42.5, bustHeight: 27, apexGap: 18.4, armLength: 60, bicep: 32, elbow: 30, wrist: 16.8,
    thigh: 60, knee: 40, calf: 39, ankle: 24, inseam: 78, skirtLength: 61, pantsLength: 105, height: 168 },
  XXL: { bust: 108, underBust: 96, waist: 90, hip: 114, neck: 39, shoulder: 44, backLength: 40.5,
    frontLength: 43.3, bustHeight: 28, apexGap: 19.2, armLength: 61, bicep: 34, elbow: 32, wrist: 17.5,
    thigh: 64, knee: 42.5, calf: 41, ankle: 25, inseam: 79, skirtLength: 62, pantsLength: 106, height: 170 },
};

// آزادی دوخت بر اساس فرم کلی لباس
export const EASE_PRESETS = {
  fitted:     { fa: 'جذب',      bust: 4,  waist: 2,  hip: 4,  sleeve: 3,  armhole: 2, cuff: 1 },
  semiFitted: { fa: 'نیمه‌آزاد', bust: 8,  waist: 4,  hip: 6,  sleeve: 4,  armhole: 3, cuff: 1.5 },
  loose:      { fa: 'آزاد',     bust: 14, waist: 10, hip: 10, sleeve: 6,  armhole: 4, cuff: 2 },
  oversized:  { fa: 'اورسایز',   bust: 22, waist: 18, hip: 16, sleeve: 8,  armhole: 5, cuff: 2.5 },
};

export function measurementsForSize(size) {
  return { ...(SIZE_CHART[size] || SIZE_CHART.M) };
}

export function easeFor(presetId) {
  return { ...(EASE_PRESETS[presetId] || EASE_PRESETS.fitted) };
}

// اندازه بدن + آزادی + تنظیمات دستی کاربر = اندازه نهایی لباس
export function derivedMeasurements(body, ease, overrides = {}) {
  const m = { ...body, ...overrides };
  const out = { ...m };
  out.bustEase = ease.bust;
  out.waistEase = ease.waist;
  out.hipEase = ease.hip;
  out.bustFinished = m.bust + ease.bust;
  out.waistFinished = m.waist + ease.waist;
  out.hipFinished = m.hip + ease.hip;
  // عمق حلقه آستین از قد کمر پشت
  out.scyeDepth = Math.round(m.backLength * 0.55 * 10) / 10;
  // ارتفاع کمر جلو کمی پایین‌تر از خط کمر پشت نیست؛ خط کمر یکسان است
  return out;
}

export function clampField(key, value) {
  const f = FIELD_MAP[key];
  if (!f) return value;
  const n = Number(value);
  if (!Number.isFinite(n)) return f.min;
  return Math.min(f.max, Math.max(f.min, n));
}

export const PRESET_NAMES = {
  fitted: 'جذب', semiFitted: 'نیمه‌آزاد', loose: 'آزاد', oversized: 'اورسایز',
};
