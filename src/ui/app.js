// رابط کاربری استودیو
import { Store } from '../store.js';
import { draft } from '../engine/pattern.js';
import { validate, applyFix } from '../engine/compat.js';
import { sewingSteps, stepsToText } from '../engine/sewing.js';
import { nest, consumptionSummary } from '../engine/nesting.js';
import { Viewer3D } from '../engine/view3d.js';
import {
  buildSheetSVG, buildPrintHTML, buildDXF, buildProjectJSON, download,
} from '../engine/exporter.js';
import {
  CATEGORIES, byCategory, itemById, searchLibrary, saveCustomComponent, LIBRARY,
} from '../data/library.js';
import { FABRICS, fabricById } from '../data/fabrics.js';
import { FIELDS, SIZES, EASE_PRESETS, PRESET_NAMES } from '../data/measurements.js';
import { interpret, applyAssistantChanges, hasProvider } from '../assistant.js';

const esc = (s) => String(s === undefined || s === null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const r1 = (v) => Math.round(Number(v) * 10) / 10;

const PATTERN_FAMILIES = [
  ['collar.flat', 'یقه برگردان تخت'], ['collar.stand', 'یقه ایستاده'],
  ['collar.rolled', 'یقه برگردان انگلیسی'], ['collar.shawl', 'یقه شالی'],
  ['collar.ruffle', 'یقه چین‌دار'], ['collar.tie', 'یقه بندی'],
  ['neck.round', 'خط گردن گرد'], ['neck.v', 'خط گردن هفت'], ['neck.square', 'خط گردن چهارگوش'],
  ['neck.boat', 'خط گردن قایقی'], ['neck.scoop', 'خط گردن اسکوپ'], ['neck.heart', 'خط گردن قلبی'],
  ['sleeve.setIn', 'آستین معمولی'], ['sleeve.puff', 'آستین پفی'], ['sleeve.flare', 'آستین کلوش'],
  ['sleeve.cap', 'آستین کلاهکی'], ['sleeve.sleeveless', 'بدون آستین'],
  ['cuff.band', 'سرآستین نوار'], ['cuff.folded', 'سرآستین دوبل'], ['cuff.shaped', 'سرآستین شکل‌دار'],
  ['cuff.elastic', 'سرآستین کشی'], ['cuff.tie', 'سرآستین بندی'],
  ['skirt.straight', 'دامن راسته'], ['skirt.aline', 'دامن فون'], ['skirt.circle', 'دامن کلوش'],
  ['skirt.panel', 'دامن ترک'], ['skirt.pencil', 'دامن مدادی'], ['skirt.mermaid', 'دامن ماهی'],
  ['skirt.pleated', 'دامن پیلی‌دار'], ['skirt.tiered', 'دامن طبقه‌ای'],
  ['pants.straight', 'شلوار راسته'], ['pants.slim', 'شلوار جذب'], ['pants.wide', 'شلوار گشاد'],
  ['pants.palazzo', 'شلوار پالازو'], ['pants.flare', 'شلوار دمپاگشاد'],
  ['pants.jogger', 'شلوار جاگر'], ['pocket.patch', 'جیب وصله‌ای'],
  ['pocket.inseam', 'جیب درزدار'], ['pocket.welt', 'جیب فیلتاب'], ['pocket.hidden', 'جیب مخفی'],
  ['pocket.curved', 'جیب منحنی'], ['closure.button', 'دکمه'], ['closure.zipHidden', 'زیپ مخفی'],
  ['wardrobe.top', 'بالاتنه'], ['garment.top', 'لباس بالاتنه'], ['facing.strip', 'سجاف'],
  ['belt.strip', 'کمربند'], ['hood.twoPiece', 'هود دوتکه'], ['lining.panel', 'آستر'],
  ['trim.ruffle', 'رافل'], ['shaping.dart', 'ساسون'],
];

const STEPS = [
  { id: 'garment', fa: 'نوع لباس', hint: 'نوع لباس پایه را انتخاب کنید؛ همه اجزای دیگر روی همین قالب ساخته می‌شوند.',
    groups: [{ cat: 'garment', key: 'garment' }, { cat: 'traditional', key: 'traditional', optional: true }] },
  { id: 'silhouette', fa: 'فرم کلی', hint: 'فرم بالاتنه، کمر و پایین‌تنه آزادی و گشادی الگو را تعیین می‌کند.',
    groups: [{ cat: 'silhouette', key: 'silhouette' }] },
  { id: 'block', fa: 'الگوی پایه', block: true },
  { id: 'neck', fa: 'خط گردن و یقه', hint: 'اول خط گردن، سپس یقه. طول خط گردن مبنای رسم نوار یقه است.',
    groups: [{ cat: 'neckline', key: 'neckline' }, { cat: 'collar', key: 'collar', optional: true }] },
  { id: 'shoulder', fa: 'سرشانه', hint: 'افتادگی، پهنای سرشانه و اپل روی حلقه آستین اثر می‌گذارد.',
    groups: [{ cat: 'shoulder', key: 'shoulder' }] },
  { id: 'sleeve', fa: 'آستین', hint: 'طول، تاج و چین آستین با حلقه آستین تطبیق داده می‌شود.',
    groups: [{ cat: 'sleeve', key: 'sleeve', optional: true }] },
  { id: 'cuff', fa: 'سرآستین', groups: [{ cat: 'cuff', key: 'cuff', optional: true }] },
  { id: 'front', fa: 'جلوی لباس', groups: [{ cat: 'front', key: 'front' }] },
  { id: 'back', fa: 'پشت لباس', groups: [{ cat: 'back', key: 'back' }] },
  { id: 'waist', fa: 'کمر', groups: [{ cat: 'waist', key: 'waist' }] },
  { id: 'bottom', fa: 'پایین‌تنه', bottom: true },
  { id: 'pocket', fa: 'جیب‌ها', groups: [{ cat: 'pocket', key: 'pockets', multi: true, optional: true }] },
  { id: 'closure', fa: 'بسته‌شدن', groups: [{ cat: 'closure', key: 'closure', optional: true }] },
  { id: 'trim', fa: 'تزئینات', groups: [{ cat: 'trim', key: 'trims', multi: true, optional: true }] },
  { id: 'lining', fa: 'آستر و لایه داخلی', groups: [
    { cat: 'lining', key: 'lining', optional: true }, { cat: 'facing', key: 'facing', optional: true },
    { cat: 'belt', key: 'belt', optional: true }] },
  { id: 'hood', fa: 'کلاه و هود', groups: [{ cat: 'hood', key: 'hood', optional: true }] },
  { id: 'fabric', fa: 'پارچه', fabric: true },
  { id: 'measure', fa: 'اندازه‌ها', measure: true },
  { id: 'result', fa: 'نتیجه نهایی', result: true },
];

const TABS = [
  ['studio', 'استودیو'], ['library', 'کتابخانه'], ['measure', 'اندازه‌ها'], ['fabric', 'پارچه'],
  ['pattern', 'الگو'], ['cut', 'برش و چیدمان'], ['sewing', 'دستور دوخت'],
  ['export', 'خروجی'], ['assistant', 'دستیار'],
];

const ROLE_STEP = {
  bodice: 'front', sleeve: 'sleeve', cuff: 'cuff', collar: 'neck', skirt: 'bottom',
  pants: 'bottom', pocket: 'pocket', closure: 'closure', facing: 'lining', lining: 'lining',
  belt: 'lining', hood: 'hood',
};

const MQ_HOTSPOTS = [
  { step: 'neck', shape: '<ellipse cx="60" cy="50" rx="15" ry="7"/>', label: 'یقه' },
  { step: 'shoulder', shape: '<ellipse cx="42" cy="58" rx="10" ry="6"/><ellipse cx="78" cy="58" rx="10" ry="6"/>', label: 'سرشانه' },
  { step: 'sleeve', shape: '<rect x="22" y="66" width="15" height="78" rx="7"/><rect x="83" y="66" width="15" height="78" rx="7"/>', label: 'آستین' },
  { step: 'cuff', shape: '<rect x="22" y="146" width="15" height="10" rx="3"/><rect x="83" y="146" width="15" height="10" rx="3"/>', label: 'سرآستین' },
  { step: 'front', shape: '<rect x="45" y="62" width="30" height="40" rx="6"/>', label: 'جلو' },
  { step: 'waist', shape: '<rect x="40" y="102" width="40" height="12" rx="5"/>', label: 'کمر' },
  { step: 'bottom', shape: '<path d="M36 116 L84 116 L98 214 L22 214 Z"/>', label: 'پایین‌تنه' },
  { step: 'pocket', shape: '<rect x="66" y="136" width="12" height="12" rx="2"/>', label: 'جیب' },
  { step: 'closure', shape: '<rect x="58" y="66" width="4" height="40" rx="2"/>', label: 'بسته‌شدن' },
];

function hotspotSvg() {
  return `<svg class="mannequin" viewBox="0 0 120 230" aria-label="انتخاب جزء با کلیک">
    <path class="mq-body" d="M60 14 m-11 0 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0"/>
    <path class="mq-body" d="M52 26 L52 34 L36 44 L28 150 L38 150 L44 78 L44 104 L36 116 L84 116 L76 104 L76 78 L82 150 L92 150 L84 44 L68 34 L68 26"/>
    <path class="mq-body" d="M38 116 L22 214 L44 214 L60 140 L76 214 L98 214 L82 116"/>
    ${MQ_HOTSPOTS.map((h) => `<g class="mq-hit" data-action="step" data-id="${h.step}" tabindex="0"><title>${h.label}</title>${h.shape}</g>`).join('')}
  </svg>`;
}

export function mountApp(store) {
  const app = new App(store);
  app.init();
  return app;
}

class App {
  constructor(store) {
    this.store = store;
    this.tab = 'studio';
    this.step = 0;
    this.query = '';
    this.filterCat = 'all';
    this.maxDifficulty = 5;
    this.zoom = 1;
    this.showSA = true;
    this.showLabels = true;
    this.messages = [];
    this.busy = false;
    this.drafted = { pieces: [], metrics: {}, notes: [] };
    this.checks = { checks: [], errors: 0, warns: 0 };
    this.viewer = null;
    this.nestResult = null;
    this.tab = 'studio';
  }

  init() {
    this.panel = document.getElementById('panel');
    this.stage = document.querySelector('.stage');
    this.preview2d = document.getElementById('preview2d');
    this.checksEl = document.getElementById('checks');
    this.tabsEl = document.getElementById('tabs');
    this.canvas = document.getElementById('view3d');
    this.sizeSelect = document.getElementById('size-select');
    this.status = document.getElementById('status');

    this.viewer = new Viewer3D(this.canvas);

    this.sizeSelect.innerHTML = SIZES.map((s) => `<option value="${s}">${s}</option>`).join('');
    this.sizeSelect.value = this.store.state.size;

    this.renderTabs();
    this.bindGlobal();
    this.store.subscribe(() => {
      this.redraft();
      this.render();
    });
    this.redraft();
    this.render();
    window.addEventListener('resize', () => this.viewer.resize());
  }

  /* ---------------- محاسبه ---------------- */
  redraft() {
    const state = this.store.state;
    const t0 = performance.now();
    try {
      this.drafted = draft(state);
      this.checks = validate(state, this.drafted);
    } catch (err) {
      this.drafted = { pieces: [], metrics: {}, notes: [] };
      this.checks = {
        checks: [{ id: 'chk-err', level: 'error', fa: `خطا در رسم الگو: ${err.message}` }],
        errors: 1, warns: 0,
      };
    }
    this.draftMs = Math.round(performance.now() - t0);
  }

  /* ---------------- رندر کلی ---------------- */
  render() {
    document.getElementById('size-select').value = this.store.state.size;
    document.body.classList.toggle('stage-flat', this.tab === 'pattern' || this.tab === 'cut');
    this.renderTabs();
    this.renderPanel();
    this.renderStage();
    this.renderChecks();
    const d = this.drafted;
    this.status.innerHTML = `<span>${d.pieces.length} قطعه</span>
      <span>${this.draftMs || 0} م‌ث</span>
      <span class="${this.checks.errors ? 'bad' : 'good'}">${this.checks.errors} خطا</span>
      <span class="warn">${this.checks.warns} هشدار</span>`;
  }

  renderTabs() {
    this.tabsEl.innerHTML = TABS.map(([id, fa]) => (
      `<button class="tab ${this.tab === id ? 'active' : ''}" data-action="tab" data-id="${id}">${fa}</button>`
    )).join('');
  }

  renderStage() {
    const state = this.store.state;
    if (this.tab === 'pattern') {
      this.renderSheet();
    } else if (this.tab === 'cut') {
      this.renderNesting();
    } else {
      this.renderPieces();
    }
    if (this.viewer) {
      this.viewer.setState(state);
      if (this.tab !== 'studio') this.viewer.draw();
    }
  }

  renderPieces() {
    const pieces = this.drafted.pieces;
    if (!pieces.length) {
      this.preview2d.innerHTML = '<p class="empty">هنوز قطعه‌ای تولید نشده است.</p>';
      return;
    }
    this.preview2d.innerHTML = `<div class="piece-grid">${pieces.map((p) => {
      const bb = p.path.bounds();
      const pad = Math.max(2, Math.min(bb.width, bb.height) * 0.08);
      const viewBox = `${r1(bb.minX - pad)} ${r1(bb.minY - pad)} ${r1(bb.width + pad * 2)} ${r1(bb.height + pad * 2)}`;
      const saPath = this.showSA ? null : null;
      void saPath;
      return `<button class="piece-card" data-action="step" data-id="${ROLE_STEP[p.role] || 'front'}">
        <svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid meet">
          <path d="${p.path.toD(2)}" fill="#f7f6f1" stroke="#243b53" stroke-width="0.6" vector-effect="non-scaling-stroke"/>
          ${this.showLabels ? p.labels.map((l) => `<text x="${r1(l.x)}" y="${r1(l.y)}" font-size="${Math.max(2, bb.height * 0.035)}" text-anchor="middle" fill="#445">${esc(l.text)}</text>`).join('') : ''}
        </svg>
        <span class="piece-name">${esc(p.fa)}</span>
        <span class="piece-meta">برش ${p.cutCount} — جای دوخت ${p.sa}</span>
      </button>`;
    }).join('')}</div>`;
  }

  renderSheet() {
    const opts = { size: this.store.state.size, seamAllowance: this.showSA, title: 'برگه الگوی لباس' };
    const svg = buildSheetSVG(this.drafted.pieces, opts);
    this.preview2d.innerHTML = `<div class="sheet-wrap" style="width:${this.zoom * 100}%">${svg}</div>
      <p class="hint">برای چاپ در مقیاس واقعی از تب «خروجی» گزینه «چاپ ۱:۱» را بزنید. خط چین: خط دوخت، خط ممتد: خط برش.</p>`;
  }

  renderNesting() {
    const state = this.store.state;
    const fabric = fabricById(state.design.fabric);
    const result = nest(this.drafted.pieces, {
      fabricWidth: Number(state.fabricWidth) || 150,
      layers: Number(state.layers) || 1,
      allowRotate: true,
    });
    this.nestResult = result;
    const W = result.fabricWidth;
    const H = Math.max(40, result.usedLength);
    const body = result.placements.map((pl) => {
      const bb = pl.piece.path.bounds();
      return `<g transform="translate(${r1(pl.x)} ${r1(pl.y)})">
        <rect x="0" y="0" width="${r1(pl.w)}" height="${r1(pl.h)}" fill="rgba(36,59,83,0.06)" stroke="#9aa7b8" stroke-width="0.2"/>
        <g transform="translate(${r1(pl.offsetX - bb.minX)} ${r1(pl.offsetY - bb.minY)})">
          <path d="${pl.piece.path.toD(2)}" fill="rgba(52,96,140,0.18)" stroke="#243b53" stroke-width="0.3"/>
        </g>
      </g>`;
    }).join('');
    this.preview2d.innerHTML = `<div class="nest-wrap">
      <svg viewBox="-2 -2 ${r1(W + 4)} ${r1(H + 4)}" preserveAspectRatio="xMidYMin meet">
        <rect x="0" y="0" width="${r1(W)}" height="${r1(H)}" fill="#f4f0e6" stroke="#c9c2b2" stroke-width="0.3"/>
        ${body}
      </svg></div>
      <p class="hint">عرض پارچه ${W} سانتی‌متر — طول مصرفی هر لایه ${r1(result.perLayer * 100)} سانتی‌متر</p>`;
  }

  renderChecks() {
    const checks = this.checks.checks || [];
    this.checksEl.innerHTML = checks.length ? checks.map((c, i) => (
      `<div class="check-item ${c.level}">
        <span class="dot"></span>
        <div class="check-body"><p>${esc(c.fa)}</p>
        ${c.fix ? `<button class="btn tiny" data-action="fix" data-id="${i}">${esc(c.fixLabel || 'اصلاح خودکار')}</button>` : ''}</div>
      </div>`
    )).join('') : '<p class="empty">بررسی انجام شد؛ موردی برای هشدار نیست.</p>';
  }

  /* ---------------- پنل‌ها ---------------- */
  renderPanel() {
    switch (this.tab) {
      case 'studio': this.panel.innerHTML = this.studioPanel(); break;
      case 'library': this.panel.innerHTML = this.libraryPanel(); break;
      case 'measure': this.panel.innerHTML = this.measurePanel(); break;
      case 'fabric': this.panel.innerHTML = this.fabricPanel(); break;
      case 'pattern': this.panel.innerHTML = this.patternPanel(); break;
      case 'cut': this.panel.innerHTML = this.cutPanel(); break;
      case 'sewing': this.panel.innerHTML = this.sewingPanel(); break;
      case 'export': this.panel.innerHTML = this.exportPanel(); break;
      case 'assistant': this.panel.innerHTML = this.assistantPanel(); break;
      default: this.panel.innerHTML = '';
    }
  }

  studioPanel() {
    const step = STEPS[this.step] || STEPS[0];
    const chips = STEPS.map((s, i) => (
      `<button class="step-chip ${i === this.step ? 'active' : ''}" data-action="step" data-id="${s.id}">
        <b>${i + 1}</b><span>${s.fa}</span></button>`
    )).join('');
    return `<div class="studio-head">
        <div>
          <h2>${step.fa}</h2>
          <p class="hint">${esc(step.hint || '')}</p>
        </div>
        ${hotspotSvg()}
      </div>
      <div class="steps-row">${chips}</div>
      <div class="step-body">${this.stepBody(step)}</div>`;
  }

  stepBody(step) {
    if (step.groups) {
      return step.groups.map((g) => this.groupBlock(g.cat, g.key, g.multi, g.optional)).join('');
    }
    if (step.bottom) return this.bottomBlock();
    if (step.block) return this.blockBlock();
    if (step.fabric) return this.fabricBlock();
    if (step.measure) return this.measureBlock();
    if (step.result) return this.resultBlock();
    return '';
  }

  groupBlock(cat, key, multi = false, optional = false) {
    const state = this.store.state;
    const items = byCategory(cat);
    if (!items.length) return '';
    const catLabel = (CATEGORIES.find((c) => c.id === cat) || { fa: cat }).fa;
    const selectedList = multi
      ? (Array.isArray(state.design[key]) ? state.design[key] : [])
      : [state.design[key]].filter(Boolean);
    const chips = items.map((item) => {
      const selected = selectedList.includes(item.id);
      return `<button class="chip ${selected ? 'selected' : ''}" data-action="${multi ? 'list' : 'select'}"
        data-cat="${key}" data-id="${item.id}" title="${esc(item.en)}">
        ${esc(item.fa)}${item.level === 'approx' ? '<span class="badge">تقریبی</span>' : ''}
        ${item.difficulty >= 4 ? '<span class="badge hard">پیشرفته</span>' : ''}
      </button>`;
    }).join('');
    const clear = optional && !multi
      ? `<button class="chip ghost ${!state.design[key] ? 'selected' : ''}" data-action="clear" data-cat="${key}">بدون این جزء</button>`
      : '';
    const params = selectedList.map((id) => this.paramBlock(id)).join('');
    return `<section class="group">
      <header><h3>${catLabel}</h3><span class="count">${items.length} مدل</span></header>
      <div class="chips">${chips}${clear}</div>
      ${params}
    </section>`;
  }

  paramBlock(itemId) {
    const item = itemById(itemId);
    if (!item) return '';
    const state = this.store.state;
    const overrides = state.params[itemId] || {};
    const rows = Object.keys(item.params).map((key) => {
      const def = item.params[key];
      if (!def || typeof def !== 'object' || !('min' in def)) return '';
      const value = overrides[key] !== undefined ? overrides[key] : def.def;
      return `<label class="param">
        <span>${esc(def.label)}</span>
        <input type="range" min="${def.min}" max="${def.max}" step="${def.step || 0.5}" value="${value}"
          data-live="param" data-item="${item.id}" data-key="${key}">
        <b data-value="${item.id}:${key}">${r1(value)}</b>
      </label>`;
    }).join('');
    return `<div class="params">
      <div class="params-head"><strong>${esc(item.fa)}</strong><span>${esc(item.en)}</span>
        <button class="btn tiny ghost" data-action="reset-param" data-id="${item.id}">بازنشانی</button></div>
      ${rows}
    </div>`;
  }

  bottomBlock() {
    const state = this.store.state;
    const garment = itemById(state.design.garment) || {};
    const kind = garment.bottomKind || 'skirt';
    const cats = kind === 'pants' || kind === 'shorts' ? ['pants', 'shorts'] : ['skirt'];
    const groups = cats.map((cat) => this.groupBlock(cat, 'bottom', false, true)).join('');
    return `<p class="hint">برای این لباس، پایین‌تنه پیشنهادی «${kind === 'pants' ? 'شلوار' : kind === 'shorts' ? 'شلوارک' : 'دامن'}» است. انتخاب پایین‌تنه دیگر هم ممکن است.</p>${groups}`;
  }

  blockBlock() {
    const m = this.drafted.metrics || {};
    const body = this.store.state.body;
    const rows = [
      ['عرض نیم بلوک جلو', r1((body.bust + this.store.state.ease.bust) / 4 + 1)],
      ['عرض نیم بلوک پشت', r1((body.bust + this.store.state.ease.bust) / 4 - 1)],
      ['عمق حلقه آستین', r1(body.scyeDepth)],
      ['قد کمر پشت', r1(body.backLength)],
      ['طول خط گردن جلو', r1(m.frontNeckLen || 0)],
      ['طول خط گردن پشت', r1(m.backNeckLen || 0)],
      ['طول حلقه آستین جلو', r1(m.armholeFront || 0)],
      ['طول حلقه آستین پشت', r1(m.armholeBack || 0)],
    ].map(([k, v]) => `<tr><th>${k}</th><td>${v} سانتی‌متر</td></tr>`).join('');
    return `<section class="group">
      <header><h3>قالب پایه محاسبه‌شده</h3></header>
      <table class="metrics">${rows}</table>
      <p class="hint">این مقادیر از اندازه‌های بدن و آزادی انتخاب‌شده محاسبه شده‌اند و مبنای همه اجزای بعدی هستند.</p>
    </section>`;
  }

  fabricBlock() {
    const state = this.store.state;
    return `<div class="fabric-grid">${FABRICS.map((f) => `
      <button class="fabric-card ${state.design.fabric === f.id ? 'selected' : ''}" data-action="select-cat"
        data-cat="fabric" data-id="${f.id}">
        <span class="swatch" style="background:${f.color}"></span>
        <strong>${esc(f.fa)}</strong>
        <span>${esc(f.fiber)} — ${f.weight} گرم</span>
        <span>عرض ${f.width} — ریزش ${Math.round(f.drape * 100)}٪ — ایستایی ${Math.round(f.body * 100)}٪</span>
        <span>${f.stretch > 0.15 ? 'کشی' : 'بدون کشسانی'} — ${esc(f.weave)}</span>
      </button>`).join('')}</div>`;
  }

  measureBlock() {
    const state = this.store.state;
    const body = state.body;
    const ease = state.ease;
    const fields = FIELDS.map((f) => `<label class="field">
      <span>${esc(f.fa)}<small>${esc(f.en)}</small></span>
      <input type="number" step="0.5" min="${f.min}" max="${f.max}" value="${r1(body[f.key] !== undefined ? body[f.key] : f.min)}"
        data-live="measure" data-key="${f.key}">
    </label>`).join('');
    const presets = Object.keys(EASE_PRESETS).map((k) => (
      `<button class="chip ${state.easePreset === k ? 'selected' : ''}" data-action="ease-preset" data-id="${k}">${PRESET_NAMES[k]}</button>`
    )).join('');
    const easeRows = ['bust', 'waist', 'hip', 'sleeve', 'cuff'].map((k) => {
      const labels = { bust: 'آزادی سینه', waist: 'آزادی کمر', hip: 'آزادی باسن', sleeve: 'آزادی آستین', cuff: 'آزادی مچ' };
      return `<label class="param"><span>${labels[k]}</span>
        <input type="range" min="0" max="${k === 'bust' ? 30 : 20}" step="0.5" value="${ease[k] || 0}"
          data-live="ease" data-key="${k}"><b>${r1(ease[k] || 0)}</b></label>`;
    }).join('');
    return `<section class="group">
      <header><h3>اندازه‌های بدن</h3><span class="count">سانتی‌متر</span></header>
      <p class="hint">اندازه‌ها را دستی وارد کنید یا از جدول سایزبندی انتخاب کنید. اندازه بدن و اندازه نهایی لباس جدا محاسبه می‌شوند.</p>
      <div class="fields">${fields}</div>
    </section>
    <section class="group">
      <header><h3>آزادی دوخت و جنس فرم</h3></header>
      <div class="chips">${presets}</div>
      <div class="params">${easeRows}</div>
    </section>`;
  }

  resultBlock() {
    const m = this.drafted.metrics || {};
    const notes = this.drafted.notes || [];
    const pieces = this.drafted.pieces || [];
    const rows = [
      ['تعداد قطعات', pieces.length],
      ['طول کل خط گردن', `${r1(m.neckLength || (m.frontNeckLen || 0) + (m.backNeckLen || 0))} سانتی‌متر`],
      ['محیط حلقه آستین', `${r1(m.armholeTotal || 0)} سانتی‌متر`],
      ['محیط تاج آستین', `${r1(m.sleeveCapLen || 0)} سانتی‌متر`],
      ['دهانه آستین', `${r1(m.sleeveHem || 0)} سانتی‌متر`],
      ['قطعات برشی', pieces.reduce((s, p) => s + (p.cutCount || 1), 0)],
    ].map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('');
    return `<section class="group">
      <header><h3>خلاصه طرح</h3></header>
      <table class="metrics">${rows}</table>
      ${notes.map((n) => `<p class="note">${esc(n)}</p>`).join('')}
    </section>
    <section class="group">
      <header><h3>مرحله بعد</h3></header>
      <p class="hint">برای دیدن الگوی کامل، برگه برش، مصرف پارچه و دستور دوخت به تب‌های «الگو»، «برش و چیدمان» و «دستور دوخت» بروید.</p>
      <div class="chips">
        <button class="chip" data-action="tab" data-id="pattern">مشاهده الگو</button>
        <button class="chip" data-action="tab" data-id="cut">چیدمان پارچه</button>
        <button class="chip" data-action="tab" data-id="sewing">دستور دوخت</button>
        <button class="chip" data-action="tab" data-id="export">خروجی</button>
      </div>
    </section>`;
  }

  libraryPanel() {
    const cats = [{ id: 'all', fa: 'همه' }, ...CATEGORIES];
    const results = searchLibrary(this.query, {
      cat: this.filterCat === 'all' ? undefined : this.filterCat,
      difficulty: this.maxDifficulty,
    });
    const options = cats.map((c) => `<option value="${c.id}" ${this.filterCat === c.id ? 'selected' : ''}>${esc(c.fa)}</option>`).join('');
    const cards = results.slice(0, 400).map((item) => {
      const catLabel = (CATEGORIES.find((c) => c.id === item.cat) || { fa: item.cat }).fa;
      const selectable = ['garment', 'silhouette', 'neckline', 'collar', 'shoulder', 'sleeve', 'cuff',
        'front', 'back', 'waist', 'closure', 'facing', 'lining', 'hood', 'belt', 'traditional'].includes(item.cat);
      const key = item.cat === 'pants' || item.cat === 'shorts' || item.cat === 'skirt' ? 'bottom' : item.cat;
      return `<article class="lib-card">
        <div class="lib-head"><strong>${esc(item.fa)}</strong><span>${esc(item.en)}</span></div>
        <p class="lib-meta">${esc(catLabel)} · ${esc(item.pattern)} · سطح ${item.difficulty}${item.level === 'approx' ? ' · تقریبی' : ''}</p>
        ${item.note ? `<p class="lib-note">${esc(item.note)}</p>` : ''}
        <div class="lib-actions">
          ${selectable || ['skirt', 'pants', 'shorts'].includes(item.cat)
            ? `<button class="btn tiny" data-action="select-key" data-cat="${key}" data-id="${item.id}">انتخاب در طرح</button>` : ''}
          ${item.cat === 'pocket' ? `<button class="btn tiny" data-action="list" data-cat="pockets" data-id="${item.id}">افزودن به جیب‌ها</button>` : ''}
          ${item.cat === 'trim' ? `<button class="btn tiny" data-action="list" data-cat="trims" data-id="${item.id}">افزودن به تزئینات</button>` : ''}
          ${item.cat === 'shaping' || item.cat === 'slit' ? `<button class="btn tiny ghost" data-action="info" data-id="${item.id}">جزئیات</button>` : ''}
        </div>
      </article>`;
    }).join('');
    const familyOptions = PATTERN_FAMILIES.map(([id, fa]) => `<option value="${id}">${esc(fa)} — ${id}</option>`).join('');
    const catOptions = CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.fa)}</option>`).join('');
    return `<div class="lib-toolbar">
      <input type="search" placeholder="جست‌وجوی فارسی یا انگلیسی…" value="${esc(this.query)}" data-live="query">
      <select data-live="filter-cat">${options}</select>
      <select data-live="filter-difficulty">
        ${[1, 2, 3, 4, 5].map((d) => `<option value="${d}" ${this.maxDifficulty === d ? 'selected' : ''}>سطح تا ${d}</option>`).join('')}
      </select>
    </div>
    <p class="hint">${results.length} جزء در کتابخانه — هر دسته قابل گسترش است و مدل‌های جدید بدون تغییر هسته اضافه می‌شوند.</p>
    <div class="lib-grid">${cards}</div>
    <section class="group">
      <header><h3>ساخت جزء جدید</h3></header>
      <p class="hint">یک جزء از صفر بسازید: دسته، نام، خانواده الگو و پارامترها را انتخاب کنید.</p>
      <form id="new-component" class="form-grid">
        <label>دسته<select name="cat">${catOptions}</select></label>
        <label>نام فارسی<input name="fa" required placeholder="مثلاً یقه جدید"></label>
        <label>نام انگلیسی<input name="en" placeholder="New collar"></label>
        <label>خانواده الگو<select name="pattern">${familyOptions}</select></label>
        <label>سطح دشواری<input type="number" name="difficulty" min="1" max="5" step="1" value="3"></label>
        <button class="btn primary" type="submit">ذخیره در کتابخانه</button>
      </form>
    </section>`;
  }

  measurePanel() {
    return this.measureBlock() + `<section class="group">
      <header><h3>تولید چند سایز</h3></header>
      <p class="hint">با تغییر سایز در نوار بالا، همه اندازه‌ها و الگو دوباره محاسبه می‌شود؛ برای تولید چند سایز، الگوی هر سایز را جدا خروجی بگیرید.</p>
      <div class="chips">${SIZES.map((s) => `<button class="chip ${this.store.state.size === s ? 'selected' : ''}" data-action="size" data-id="${s}">${s}</button>`).join('')}</div>
    </section>`;
  }

  fabricPanel() {
    return this.fabricBlock();
  }

  patternPanel() {
    const pieces = this.drafted.pieces;
    const rows = pieces.map((p) => `<tr>
      <th>${esc(p.fa)}</th><td>${p.cutCount}</td><td>${p.sa}</td>
      <td>${r1(p.bounds.width)} × ${r1(p.bounds.height)}</td></tr>`).join('');
    return `<section class="group">
      <header><h3>قطعات الگو</h3><span class="count">${pieces.length} قطعه</span></header>
      <table class="metrics">
        <thead><tr><th>قطعه</th><th>تعداد برش</th><th>جای دوخت</th><th>ابعاد (cm)</th></tr></thead>
        <tbody>${rows || '<tr><td colspan="4">قطعه‌ای نیست</td></tr>'}</tbody>
      </table>
      <div class="chips">
        <button class="chip" data-action="toggle-sa">${this.showSA ? 'پنهان کردن جای دوخت' : 'نمایش جای دوخت'}</button>
        <button class="chip" data-action="zoom" data-id="in">بزرگ‌نمایی</button>
        <button class="chip" data-action="zoom" data-id="out">کوچک‌نمایی</button>
        <button class="chip" data-action="export-svg">دانلود SVG</button>
      </div>
    </section>
    <section class="group">
      <header><h3>راهنما</h3></header>
      <p class="hint">خط ممتد: خط برش شامل جای دوخت. خط‌چین: خط دوخت. خط قرمز: راستای تار پارچه. خط سبز: نشانه تطبیق.</p>
      <p class="hint">هر تغییر در طراحی (یقه، آستین، کمر، قد) بلافاصله در همین قطعات منعکس می‌شود.</p>
    </section>`;
  }

  cutPanel() {
    const state = this.store.state;
    const result = this.nestResult || nest(this.drafted.pieces, {
      fabricWidth: Number(state.fabricWidth) || 150, layers: state.layers, allowRotate: true,
    });
    const s = consumptionSummary(result);
    return `<section class="group">
      <header><h3>پارچه و لایه‌های برش</h3></header>
      <div class="fields">
        <label class="field"><span>عرض پارچه (cm)</span>
          <input type="number" min="90" max="220" step="5" value="${state.fabricWidth}" data-live="fabric-width"></label>
        <label class="field"><span>تعداد لایه</span>
          <input type="number" min="1" max="20" step="1" value="${state.layers}" data-live="layers"></label>
      </div>
    </section>
    <section class="group">
      <header><h3>نتیجه چیدمان</h3></header>
      <table class="metrics">
        <tr><th>طول مصرفی هر لایه</th><td>${s.perLayer} متر</td></tr>
        <tr><th>مصرف کل (${state.layers} لایه)</th><td>${s.total} متر</td></tr>
        <tr><th>بهره‌وری چیدمان</th><td>${s.efficiency}٪</td></tr>
        <tr><th>پرت پارچه</th><td>${s.waste}٪</td></tr>
        <tr><th>قطعات چرخیده</th><td>${s.rotated}</td></tr>
        <tr><th>قطعات جا نشده</th><td>${s.overflow}</td></tr>
      </table>
      <p class="hint">راستای تار در چیدمان حفظ می‌شود؛ قطعاتی که از عرض پارچه بزرگ‌ترند چرخانده می‌شوند.</p>
    </section>`;
  }

  sewingPanel() {
    const steps = sewingSteps(this.store.state, this.drafted);
    return `<section class="group">
      <header><h3>دستورالعمل دوخت</h3><span class="count">${steps.length} مرحله</span></header>
      <div class="steps-list">${steps.map((s) => `
        <article class="sew-step">
          <span class="sew-num">${s.n}</span>
          <div>
            <h4>${esc(s.title)}</h4>
            <p>${esc(s.detail)}</p>
            <p class="sew-meta">قطعات: ${esc(s.pieces.join('، ') || '—')}</p>
            ${s.tip ? `<p class="sew-tip">نکته: ${esc(s.tip)}</p>` : ''}
            <p class="sew-meta">کنترل کیفیت: ${esc(s.qc)}</p>
          </div>
        </article>`).join('')}</div>
      <div class="chips"><button class="chip" data-action="copy-sewing">کپی متن دستور دوخت</button></div>
    </section>`;
  }

  exportPanel() {
    const m = this.drafted.metrics || {};
    return `<section class="group">
      <header><h3>خروجی طرح</h3></header>
      <div class="chips">
        <button class="chip" data-action="export-svg">SVG الگو (۱:۱)</button>
        <button class="chip" data-action="export-print">چاپ ۱:۱ روی A4</button>
        <button class="chip" data-action="export-dxf">DXF برای CAD</button>
        <button class="chip" data-action="export-json">فایل پروژه (JSON)</button>
        <button class="chip" data-action="import-json">بازکردن فایل پروژه</button>
      </div>
      <input type="file" id="import-file" accept="application/json" hidden>
    </section>
    <section class="group">
      <header><h3>خلاصه فنی</h3></header>
      <table class="metrics">
        <tr><th>اندازه</th><td>${esc(this.store.state.size)}</td></tr>
        <tr><th>قطعات</th><td>${this.drafted.pieces.length}</td></tr>
        <tr><th>کل برش</th><td>${this.drafted.pieces.reduce((s, p) => s + p.cutCount, 0)}</td></tr>
        <tr><th>حلقه آستین</th><td>${r1(m.armholeTotal || 0)} سانتی‌متر</td></tr>
        <tr><th>خط گردن</th><td>${r1(m.neckLength || 0)} سانتی‌متر</td></tr>
      </table>
      <p class="hint">فایل SVG و DXF در مقیاس واقعی هستند؛ DXF با واحد میلی‌متر و لایه‌های PATTERN و SEAM_ALLOWANCE.</p>
    </section>`;
  }

  assistantPanel() {
    const messages = this.messages.map((m) => (
      `<div class="msg ${m.role}"><p>${esc(m.text).replace(/\n/g, '<br>')}</p></div>`
    )).join('');
    return `<section class="group">
      <header><h3>دستیار طراحی</h3><span class="count">${hasProvider() ? 'مدل آنلاین' : 'موتور محلی'}</span></header>
      <p class="hint">مثال: «آستین را لاله‌ای کن»، «یقه را انگلیسی کن»، «دامن را نیم‌کلوش کن»، «جیب اضافه کن»، «کمر را باریک‌تر کن»، «چند مدل پیشنهاد بده».</p>
      <div class="chat">${messages || '<p class="empty">هنوز پیامی نیست.</p>'}</div>
      <form id="assistant-form" class="chat-form">
        <input name="text" placeholder="درخواست خود را بنویسید…" autocomplete="off" required>
        <button class="btn primary" type="submit">ارسال</button>
      </form>
    </section>`;
  }

  /* ---------------- رویدادها ---------------- */
  bindGlobal() {
    document.getElementById('tabs').addEventListener('click', (e) => {
      const el = e.target.closest('[data-action="tab"]');
      if (el) this.setTab(el.dataset.id);
    });

    document.getElementById('main').addEventListener('click', (e) => this.onClick(e));
    document.getElementById('main').addEventListener('input', (e) => this.onInput(e));
    document.getElementById('main').addEventListener('change', (e) => this.onCommit(e));
    document.getElementById('main').addEventListener('submit', (e) => this.onSubmit(e));

    document.getElementById('undo').addEventListener('click', () => {
      if (this.store.undo()) this.toast('واگرد انجام شد');
    });
    document.getElementById('redo').addEventListener('click', () => {
      if (this.store.redo()) this.toast('ازنو انجام شد');
    });
    document.getElementById('reset').addEventListener('click', () => {
      this.store.reset();
      this.toast('طرح جدید ساخته شد');
    });
    document.getElementById('size-select').addEventListener('change', (e) => {
      this.store.setSize(e.target.value);
    });

    document.getElementById('toggle-sa').addEventListener('change', (e) => {
      this.showSA = e.target.checked;
      this.renderStage();
    });
    document.getElementById('toggle-labels').addEventListener('change', (e) => {
      this.showLabels = e.target.checked;
      this.renderStage();
    });
    document.querySelectorAll('[data-zoom]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dir = btn.dataset.zoom;
        this.zoom = Math.max(0.5, Math.min(3, this.zoom + (dir === 'in' ? 0.2 : -0.2)));
        this.renderStage();
      });
    });
  }

  setTab(id) {
    this.tab = id;
    this.render();
  }

  setStep(idOrIndex) {
    const idx = STEPS.findIndex((s) => s.id === idOrIndex);
    if (idx >= 0) this.step = idx;
    else if (typeof idOrIndex === 'number') this.step = idOrIndex;
    if (this.tab !== 'studio') this.tab = 'studio';
    this.render();
  }

  onClick(e) {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const a = el.dataset.action;
    const id = el.dataset.id;
    const cat = el.dataset.cat;
    const state = this.store.state;

    if (a === 'tab') this.setTab(id);
    else if (a === 'step') this.setStep(id);
    else if (a === 'size') this.store.setSize(id);
    else if (a === 'ease-preset') this.store.setEasePreset(id);
    else if (a === 'select') this.store.select(cat, id);
    else if (a === 'select-cat') this.store.select(cat, id);
    else if (a === 'select-key') {
      this.store.select(cat, id);
      this.toast('جزء به طرح اضافه شد');
    } else if (a === 'clear') this.store.select(cat, null);
    else if (a === 'list') this.store.toggleList(cat, id);
    else if (a === 'reset-param') {
      const item = itemById(id);
      if (item) {
        this.store.update((s) => { delete s.params[id]; });
        this.toast('پارامترها بازنشانی شد');
      }
    } else if (a === 'fix') {
      const check = this.checks.checks[Number(id)];
      if (check && check.fix) {
        this.store.update((s) => applyFix(s, check.fix));
        this.toast('اصلاح اعمال شد');
      }
    } else if (a === 'toggle-sa') {
      this.showSA = !this.showSA;
      this.render();
    } else if (a === 'zoom') {
      this.zoom = Math.max(0.5, Math.min(3, this.zoom + (id === 'in' ? 0.2 : -0.2)));
      this.renderStage();
    } else if (a === 'export-svg') this.exportSVG();
    else if (a === 'export-print') this.printPattern();
    else if (a === 'export-dxf') this.exportDXF();
    else if (a === 'export-json') this.exportJSON();
    else if (a === 'import-json') document.getElementById('import-file').click();
    else if (a === 'copy-sewing') this.copySewing();
    else if (a === 'info') this.toast(itemById(id) ? itemById(id).fa : '');
    void state;
  }

  onInput(e) {
    const el = e.target;
    const kind = el.dataset.live;
    if (!kind) return;
    if (kind === 'param') {
      const { item, key } = el.dataset;
      this.store.live((s) => {
        if (!s.params[item]) s.params[item] = {};
        s.params[item][key] = Number(el.value);
      });
      const out = document.querySelector(`[data-value="${item}:${key}"]`);
      if (out) out.textContent = r1(el.value);
      this.redraft();
      this.renderStage();
      this.renderChecks();
    } else if (kind === 'ease') {
      this.store.live((s) => { s.ease = { ...s.ease, [el.dataset.key]: Number(el.value) }; });
      this.redraft();
      this.renderStage();
    } else if (kind === 'measure') {
      this.store.live((s) => {
        if (!s.measurementOverrides) s.measurementOverrides = {};
        s.measurementOverrides[el.dataset.key] = Number(el.value);
      });
      this.redraft();
      this.renderStage();
    } else if (kind === 'fabric-width') {
      this.store.live((s) => { s.fabricWidth = Number(el.value); });
      this.redraft();
      this.renderNesting();
    } else if (kind === 'layers') {
      this.store.live((s) => { s.layers = Number(el.value); });
      this.renderNesting();
      this.renderPanel();
    } else if (kind === 'query') {
      this.query = el.value;
      this.renderPanel();
      const input = this.panel.querySelector('[data-live="query"]');
      if (input) { input.focus(); input.setSelectionRange(input.value.length, input.value.length); }
    }
  }

  onCommit(e) {
    const el = e.target;
    const kind = el.dataset.live;
    if (!kind) return;
    if (kind === 'param') {
      const { item, key } = el.dataset;
      this.store.update((s) => {
        if (!s.params[item]) s.params[item] = {};
        s.params[item][key] = Number(el.value);
      });
    } else if (kind === 'ease') {
      this.store.update((s) => { s.ease = { ...s.ease, [el.dataset.key]: Number(el.value) }; });
    } else if (kind === 'measure') {
      this.store.update((s) => {
        if (!s.measurementOverrides) s.measurementOverrides = {};
        s.measurementOverrides[el.dataset.key] = Number(el.value);
      });
    } else if (kind === 'fabric-width') {
      this.store.update((s) => { s.fabricWidth = Number(el.value); });
    } else if (kind === 'layers') {
      this.store.update((s) => { s.layers = Number(el.value); });
    } else if (kind === 'filter-cat') {
      this.filterCat = el.value;
      this.renderPanel();
    } else if (kind === 'filter-difficulty') {
      this.maxDifficulty = Number(el.value);
      this.renderPanel();
    }
  }

  onSubmit(e) {
    if (e.target.id === 'new-component') {
      e.preventDefault();
      const fd = new FormData(e.target);
      const def = {
        cat: fd.get('cat'),
        fa: String(fd.get('fa') || '').trim(),
        en: String(fd.get('en') || '').trim() || String(fd.get('fa') || '').trim(),
        pattern: fd.get('pattern'),
        difficulty: Number(fd.get('difficulty')) || 3,
        params: {},
      };
      if (!def.fa) return;
      const created = saveCustomComponent(def);
      this.store.update((s) => {
        const cat = created.cat === 'skirt' || created.cat === 'pants' || created.cat === 'shorts'
          ? 'bottom' : created.cat;
        if (['pocket', 'trim'].includes(created.cat)) {
          if (!Array.isArray(s.design[`${created.cat}s`])) s.design[`${created.cat}s`] = [];
          s.design[`${created.cat}s`].push(created.id);
        } else if (cat in s.design) {
          s.design[cat] = created.id;
        }
      });
      this.toast('جزء جدید ساخته شد');
      this.render();
    } else if (e.target.id === 'assistant-form') {
      e.preventDefault();
      const input = e.target.querySelector('input[name="text"]');
      const text = input.value.trim();
      if (!text || this.busy) return;
      input.value = '';
      this.messages.push({ role: 'user', text });
      this.busy = true;
      this.renderPanel();
      interpret(text, this.store.state).then((res) => {
        this.messages.push({ role: 'bot', text: res.reply || '…' });
        const changes = res.changes || [];
        if (changes.length) {
          this.store.update((s) => applyAssistantChanges(s, changes));
        }
        this.busy = false;
        this.renderPanel();
        const chat = this.panel.querySelector('.chat');
        if (chat) chat.scrollTop = chat.scrollHeight;
      }).catch((err) => {
        this.messages.push({ role: 'bot', text: `خطا: ${err.message}` });
        this.busy = false;
        this.renderPanel();
      });
    }
  }

  /* ---------------- خروجی‌ها ---------------- */
  exportSVG() {
    const svg = buildSheetSVG(this.drafted.pieces, { size: this.store.state.size, seamAllowance: this.showSA });
    download(`pattern-${this.store.state.size}.svg`, svg, 'image/svg+xml');
    this.toast('فایل SVG دانلود شد');
  }

  printPattern() {
    const html = buildPrintHTML(this.drafted.pieces, {
      size: this.store.state.size, seamAllowance: this.showSA,
    });
    const frame = document.createElement('iframe');
    frame.style.position = 'fixed';
    frame.style.left = '-9999px';
    frame.style.width = '1px';
    frame.style.height = '1px';
    document.body.appendChild(frame);
    const doc = frame.contentWindow.document;
    doc.open();
    doc.write(html);
    doc.close();
    setTimeout(() => {
      try {
        frame.contentWindow.focus();
        frame.contentWindow.print();
      } catch (err) {
        this.toast('چاپ در این مرورگر پشتیبانی نمی‌شود؛ خروجی SVG را ذخیره کنید.');
      }
    }, 700);
    this.toast('پنجره چاپ آماده شد — مقیاس ۱:۱ را انتخاب کنید');
  }

  exportDXF() {
    const dxf = buildDXF(this.drafted.pieces, { seamAllowance: this.showSA });
    download(`pattern-${this.store.state.size}.dxf`, dxf, 'application/dxf');
    this.toast('فایل DXF دانلود شد');
  }

  exportJSON() {
    const json = buildProjectJSON(this.store.state, this.drafted);
    download('clothstudio-project.json', json, 'application/json');
    this.toast('فایل پروژه ذخیره شد');
  }

  copySewing() {
    const steps = sewingSteps(this.store.state, this.drafted);
    const text = stepsToText(steps);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => this.toast('متن دستور دوخت کپی شد'))
        .catch(() => this.toast('کپی ممکن نشد'));
    } else {
      this.toast('کپی در این مرورگر پشتیبانی نمی‌شود');
    }
  }

  toast(message) {
    const box = document.getElementById('toast');
    if (!box) return;
    box.textContent = message;
    box.hidden = false;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => { box.hidden = true; }, 2600);
  }
}

// دریافت رویداد فایل پروژه (در سطح سند، چون ورودی در پنل دوباره ساخته می‌شود)
document.addEventListener('change', (e) => {
  if (e.target && e.target.id === 'import-file' && e.target.files && e.target.files[0]) {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = () => {
      const app = window.__clothstudio;
      if (app) {
        const ok = app.store.loadProject(String(reader.result));
        app.toast(ok ? 'پروژه بارگذاری شد' : 'فایل پروژه معتبر نیست');
      }
    };
    reader.readAsText(file);
  }
});

export { App, STEPS };
