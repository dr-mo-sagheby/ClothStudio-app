// وضعیت برنامه، تاریخچه تغییرات و ذخیره‌سازی محلی
import {
  measurementsForSize, derivedMeasurements, easeFor, clampField, FIELDS, SIZE_CHART,
} from './data/measurements.js';
import { byCategory, loadCustomComponents } from './data/library.js';

const STORAGE_KEY = 'clothstudio.project.v1';

function idByPattern(cat, pattern, fallbackIndex = 0) {
  const list = byCategory(cat);
  const found = list.find((x) => x.pattern === pattern);
  return (found || list[fallbackIndex] || list[0] || { id: '' }).id;
}

export function defaultState() {
  loadCustomComponents();
  const body = measurementsForSize('M');
  const ease = easeFor('fitted');
  return {
    version: 1,
    size: 'M',
    base: { ...body },
    measurementOverrides: {},
    body: derivedMeasurements(body, ease, {}),
    easePreset: 'fitted',
    ease,
    sa: 1.5,
    fabricWidth: 150,
    layers: 1,
    design: {
      garment: idByPattern('garment', 'garment.top', 1),
      silhouette: byCategory('silhouette')[1] ? byCategory('silhouette')[1].id : byCategory('silhouette')[0].id,
      neckline: idByPattern('neckline', 'neck.round'),
      collar: idByPattern('collar', 'collar.rolled'),
      shoulder: idByPattern('shoulder', 'shoulder.natural'),
      sleeve: byCategory('sleeve').find((s) => s.pattern === 'sleeve.setIn'
        && s.params.length && s.params.length.def > 0.5).id,
      cuff: idByPattern('cuff', 'cuff.band'),
      front: byCategory('front')[0].id,
      back: byCategory('back')[0].id,
      waist: idByPattern('waist', 'waist.natural'),
      bottom: null,
      closure: idByPattern('closure', 'closure.button'),
      fabric: 'cotton-poplin',
      facing: null,
      lining: null,
      hood: null,
      belt: null,
      traditional: null,
      pockets: [],
      trims: [],
    },
    params: {},
    notes: '',
  };
}

export function recompute(state) {
  const base = { ...(state.base || {}) };
  const overrides = state.measurementOverrides || {};
  for (const f of FIELDS) {
    if (overrides[f.key] !== undefined) base[f.key] = clampField(f.key, overrides[f.key]);
  }
  state.base = base;
  state.body = derivedMeasurements(base, state.ease, {});
  return state;
}

export class Store {
  constructor() {
    this.listeners = [];
    this.history = [];
    this.future = [];
    this.state = this.load() || defaultState();
    this.state = recompute(this.state);
    this.state.params = this.state.params || {};
  }

  subscribe(fn) {
    this.listeners.push(fn);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== fn);
    };
  }

  emit() {
    for (const fn of this.listeners) fn(this.state);
  }

  snapshot() {
    this.history.push(JSON.stringify(this.state));
    if (this.history.length > 40) this.history.shift();
    this.future = [];
  }

  update(mutator, options = {}) {
    if (options.snapshot !== false) this.snapshot();
    mutator(this.state);
    this.state = recompute(this.state);
    this.save();
    this.emit();
  }

  // تغییر زنده بدون ثبت در تاریخچه و بدون رندر کامل (برای کشیدن اسلایدرها)
  live(mutator) {
    mutator(this.state);
    this.state = recompute(this.state);
  }

  set(key, value) {
    this.update((s) => { s[key] = value; });
  }

  setSize(size) {
    this.update((s) => {
      s.size = size;
      s.base = measurementsForSize(size);
      s.measurementOverrides = {};
    });
  }

  setMeasurement(key, value) {
    this.update((s) => {
      if (!s.measurementOverrides) s.measurementOverrides = {};
      s.measurementOverrides[key] = clampField(key, value);
    });
  }

  setEasePreset(preset) {
    this.update((s) => {
      s.easePreset = preset;
      s.ease = easeFor(preset);
    });
  }

  setEase(key, value) {
    this.update((s) => {
      s.ease = { ...s.ease, [key]: Number(value) };
    });
  }

  select(cat, id) {
    this.update((s) => { s.design[cat] = id; });
  }

  toggleList(key, id) {
    this.update((s) => {
      const list = Array.isArray(s.design[key]) ? [...s.design[key]] : [];
      const i = list.indexOf(id);
      if (i >= 0) list.splice(i, 1);
      else list.push(id);
      s.design[key] = list;
    });
  }

  setParam(itemId, key, value) {
    this.update((s) => {
      if (!s.params[itemId]) s.params[itemId] = {};
      s.params[itemId][key] = Number(value);
    });
  }

  resetParam(itemId, key) {
    this.update((s) => {
      if (s.params[itemId]) delete s.params[itemId][key];
    });
  }

  undo() {
    if (!this.history.length) return false;
    this.future.push(JSON.stringify(this.state));
    this.state = JSON.parse(this.history.pop());
    this.save();
    this.emit();
    return true;
  }

  redo() {
    if (!this.future.length) return false;
    this.history.push(JSON.stringify(this.state));
    this.state = JSON.parse(this.future.pop());
    this.save();
    this.emit();
    return true;
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (err) {
      // ذخیره‌سازی محلی در دسترس نیست؛ برنامه ادامه می‌دهد
    }
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.design) return null;
      return parsed;
    } catch (err) {
      return null;
    }
  }

  loadProject(json) {
    try {
      const data = typeof json === 'string' ? JSON.parse(json) : json;
      const next = data.state || data;
      if (!next || !next.design) throw new Error('ساختار پروژه معتبر نیست');
      this.update((s) => {
        Object.assign(s, next);
      });
      return true;
    } catch (err) {
      return false;
    }
  }

  reset() {
    this.update((s) => Object.assign(s, defaultState()));
  }
}

export const SIZES = Object.keys(SIZE_CHART);
