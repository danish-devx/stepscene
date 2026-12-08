/* ------------------------------------------------------------------ */
/* Playground engine — heap / value model.                             */
/* Primitives stay inline; objects, arrays, functions, classes and     */
/* promises live in a simulated heap with ids so the UI can show them. */
/* ------------------------------------------------------------------ */

let HEAP_SEQ = 1;

export function resetHeapSeq() {
  HEAP_SEQ = 1;
}

export class HeapObj {
  constructor(kind, meta = {}) {
    this.id = HEAP_SEQ++;
    this.kind = kind; // 'object' | 'array' | 'function' | 'class' | 'instance' | 'error'
    Object.assign(this, meta);
  }
}

/* a user-declared function: AST + captured lexical env ---------------- */
export function makeFunction(meta) {
  return new HeapObj('function', {
    name: meta.name || '<anonymous>',
    params: meta.params || [],
    body: meta.body,
    env: meta.env,
    isArrow: !!meta.isArrow,
    isAsync: !!meta.isAsync,
    isGenerator: !!meta.isGenerator,
    thisMode: meta.isArrow ? 'lexical' : 'dynamic',
    native: null,
  });
}

/* a native builtin (Math.floor, console.log...) ----------------------- */
export function makeNative(name, fn, opts = {}) {
  const h = new HeapObj('function', {
    name,
    native: fn,
    eventful: !!opts.eventful, // generator natives that emit engine events
  });
  return h;
}

export class JSPromise {
  constructor() {
    this.id = HEAP_SEQ++;
    this.kind = 'promise';
    this.state = 'pending';
    this.value = undefined;
    this.reactions = []; // { chained, cb, onError }
  }
}

/* ---------------------------- runtime ------------------------------- */

export function createHeap() {
  const items = new Map(); // id -> HeapObj
  const reg = (obj) => {
    items.set(obj.id, obj);
    return obj;
  };
  return {
    items,
    reg,
    count: () => items.size,
    /* compact listing for the HeapPanel */
    list() {
      const out = [];
      for (const obj of items.values()) {
        out.push({
          id: obj.id,
          kind: obj.kind,
          name: obj.builtinName || null,
          preview: inspect(obj, { heap: { items }, depth: 1, compact: true }),
          retained: obj.kind === 'function' && obj.env && obj.env.retainedBy ? obj.env.retainedBy : null,
        });
      }
      return out;
    },
  };
}

export const kindOf = (v) => {
  if (v === null) return 'null';
  if (v === undefined) return 'undefined';
  if (v instanceof HeapObj) return v.kind;
  return typeof v; // number | string | boolean | bigint | symbol
};

export const isPrimitive = (v) => !(v instanceof HeapObj);

/* ------------------------------------------------------------------ */
/* inspect — display strings for memory / heap / console panels        */
/* ------------------------------------------------------------------ */

function fmtPrimitive(v) {
  if (typeof v === 'string') return `'${v}'`;
  if (v === undefined) return 'undefined';
  if (v === null) return 'null';
  return String(v);
}

export function inspect(v, opts = {}) {
  const heap = opts.heap || { items: new Map() };
  const depth = opts.depth ?? 2;
  const compact = opts.compact ?? false;
  const maxLen = compact ? 26 : 60;

  const short = (s) => (s.length > maxLen ? `${s.slice(0, maxLen - 1)}…` : s);

  if (v instanceof JSPromise) {
    const val = v.state === 'pending' ? '' : ` → ${inspect(v.value, { heap, depth: 0, compact: true })}`;
    return `Promise(${v.state}${val})`;
  }
  if (v instanceof HeapObj) {
    switch (v.kind) {
      case 'function':
        return `f ${v.name}()`;
      case 'class':
        return `class ${v.name}`;
      case 'instance': {
        if (depth <= 0) return `#obj`;
        const proto = v.cls ? ` : ${v.cls.name}` : '';
        const parts = [];
        for (const [k, val] of v.props) parts.push(`${k}: ${inspect(val, { heap, depth: depth - 1, compact })}`);
        return short(`{${parts.join(', ')}}`) + proto;
      }
      case 'generator': {
        const st = v.genState;
        const tag = !st || !st.started ? 'fresh' : st.done ? 'done' : 'paused';
        return `gen ${v.name} · ${tag}`;
      }
      case 'error': {
        return `${v.errorName}: ${v.message}`;
      }
      case 'array': {
        if (depth <= 0) return `[…(${v.elements.length})]`;
        const parts = v.elements.slice(0, 6).map((el) => inspect(el, { heap, depth: depth - 1, compact }));
        if (v.elements.length > 6) parts.push(`+${v.elements.length - 6} more`);
        return `[${parts.join(', ')}]`;
      }
      case 'object': {
        if (depth <= 0) return `#obj`;
        const keys = [...v.props.keys()].slice(0, 5);
        const parts = keys.map((k) => `${k}: ${inspect(v.props.get(k), { heap, depth: depth - 1, compact })}`);
        if (v.props.size > 5) parts.push(`+${v.props.size - 5} more`);
        return `{${parts.join(', ')}}`;
      }
      default:
        return `#${v.id}`;
    }
  }
  return fmtPrimitive(v);
}

/* value type tag for the MemoryPanel type chips ----------------------- */
export function typeTag(v) {
  if (v === undefined) return 'special';
  if (v === null) return 'special';
  if (v instanceof JSPromise) return 'object';
  if (v instanceof HeapObj) {
    if (v.kind === 'function') return 'function';
    if (v.kind === 'class') return 'function';
    if (v.kind === 'error') return 'object';
    return 'object';
  }
  if (typeof v === 'string') return 'string';
  if (typeof v === 'number') return 'number';
  if (typeof v === 'boolean') return 'boolean';
  return 'special';
}

/* display + string conversion (teaching-grade coercion) --------------- */
export function toDisplay(v) {
  return inspect(v, { depth: 1 });
}

export function jsToString(v) {
  if (typeof v === 'string') return v;
  if (typeof v === 'number') return String(v);
  if (typeof v === 'boolean') return String(v);
  if (v === null) return 'null';
  if (v === undefined) return 'undefined';
  if (v instanceof JSPromise) return '[object Promise]';
  if (v instanceof HeapObj) {
    if (v.kind === 'array') return v.elements.map(jsToString).join(',');
    if (v.kind === 'function') return `function ${v.name}() { … }`;
    if (v.kind === 'error') return `${v.errorName}: ${v.message}`;
    return '[object Object]';
  }
  return String(v);
}

export function toNumber(v) {
  if (typeof v === 'number') return v;
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (v === null) return 0;
  if (v === undefined) return NaN;
  if (typeof v === 'string') {
    const t = v.trim();
    if (t === '') return 0;
    const n = Number(t);
    return n;
  }
  return NaN;
}

export function toBoolean(v) {
  if (v === undefined || v === null) return false;
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v !== 0 && !Number.isNaN(v);
  if (typeof v === 'string') return v.length > 0;
  return true; // objects
}

export function looseEquals(a, b) {
  if (!(a instanceof HeapObj) && !(b instanceof HeapObj) && !(a instanceof JSPromise) && !(b instanceof JSPromise)) {
    if (typeof a === typeof b) return a === b;
  }
  if ((a instanceof HeapObj || a instanceof JSPromise) && (b instanceof HeapObj || b instanceof JSPromise)) {
    return a === b;
  }
  if ((a === null || a === undefined) && (b === null || b === undefined)) return true;
  /* null/undefined is only loosely equal to itself (null == 0 → false) */
  if (a === null || a === undefined || b === null || b === undefined) return false;
  if ((a instanceof HeapObj || a instanceof JSPromise) || (b instanceof HeapObj || b instanceof JSPromise)) {
    const obj = a instanceof HeapObj || a instanceof JSPromise ? a : b;
    const prim = a instanceof HeapObj || a instanceof JSPromise ? b : a;
    if (prim === null || prim === undefined) return false;
    return looseEquals(jsToString(obj), prim);
  }
  /* Spec §7.2.14 abstract equality — booleans coerce to numbers first */
  if (typeof a === 'boolean') return looseEquals(toNumber(a), b);
  if (typeof b === 'boolean') return looseEquals(a, toNumber(b));
  /* number vs string → coerce the STRING to a number (0 == '' → true,
     '' == 0 → true). Old behaviour stringified the number instead.    */
  if (typeof a === 'number' && typeof b === 'string') return a === toNumber(b);
  if (typeof a === 'string' && typeof b === 'number') return toNumber(a) === b;
  if (typeof a === 'string' || typeof b === 'string') {
    return jsToString(a) === jsToString(b);
  }
  return toNumber(a) === toNumber(b);
}
