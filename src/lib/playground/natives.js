/* ------------------------------------------------------------------ */
/* Playground engine — builtin natives: console, timers, promises,     */
/* fetch, Math/JSON/Object/Array/String methods.                       */
/*                                                                     */
/* Silent natives:  (rt, args, thisVal) => value                       */
/* Eventful natives: function* (rt, args, thisVal, label) => value     */
/*   — they mutate rt queues and yield engine events for the snapshot. */
/* ix = interpreter API injected at setup time:                        */
/*   { callAny, heap, EngineError helpers }                            */
/* ------------------------------------------------------------------ */

import {
  HeapObj,
  JSPromise,
  makeNative,
  makeFunction,
  jsToString,
  toNumber,
  toBoolean,
  inspect,
  looseEquals,
} from './heap.js';
import { EngineError } from './errors.js';

const err = (kind, msg) => {
  throw new EngineError(kind, msg);
};

function makeBoundNative(name, fn, thisArg, opts = {}) {
  const h = makeNative(name, fn, opts);
  h.boundThis = thisArg;
  return h;
}

/* ------------------------------------------------------------------ */
/* Promise runtime                                                     */
/* ------------------------------------------------------------------ */

/* resolve a value into a promise (await + statics) */
export function resolveToPromise(v) {
  if (v instanceof JSPromise) return v;
  const p = new JSPromise();
  p.state = 'fulfilled';
  p.value = v;
  return p;
}

/* run one reaction: user callback (or internal resume), then settle the
   chained promise — unwrapping promise results like real .then does.  */
function* runReaction(rt, reaction, value, isError) {
  const { chained, cb, errCb } = reaction;
  let result = value;
  let threw = isError;
  if (!isError && cb) {
    try {
      if (cb.internal) {
        result = yield* cb.internal(value, false);
      } else {
        result = yield* ix.callAny(rt, cb, [value], undefined, `${cb.name || 'callback'}()`);
      }
      threw = false;
    } catch (e) {
      result = e instanceof EngineError ? errorValue(e) : e;
      threw = true;
    }
  } else if (isError) {
    /* internal continuations (await / for-await resume) receive the
       rejection and handle it themselves — never drop them, otherwise
       an `await` on an aborted fetch would hang forever */
    if (cb && cb.internal) {
      try {
        result = yield* cb.internal(value, true);
        threw = false;
      } catch (e) {
        result = e instanceof EngineError ? errorValue(e) : e;
        threw = true;
      }
    } else {
      const handler = errCb || (reaction.onError ? cb : null); // .catch(cb) or .then(null, cb)
      if (handler && !handler.internal) {
        try {
          result = yield* ix.callAny(rt, handler, [value], undefined, `${handler.name || 'callback'}()`);
          threw = false;
        } catch (e) {
          result = e instanceof EngineError ? errorValue(e) : e;
          threw = true;
        }
      } else if (handler && handler.internal) {
        try {
          result = yield* handler.internal(value, true);
          threw = false;
        } catch (e) {
          result = e instanceof EngineError ? errorValue(e) : e;
          threw = true;
        }
      }
      // no handler → pass the error through unchanged
    }
  }
  if (reaction.noSettle) return;
  if (threw) {
    settle(rt, chained, 'rejected', result);
  } else if (result instanceof JSPromise) {
    if (result.state === 'fulfilled') settle(rt, chained, 'fulfilled', result.value);
    else if (result.state === 'rejected') settle(rt, chained, 'rejected', result.value);
    else result.reactions.push({ chained, cb: null, onError: false, passValue: true });
  } else {
    settle(rt, chained, 'fulfilled', result);
  }
}

export function errorValue(e) {
  if (e instanceof HeapObj) return e;
  const h = new HeapObj('error', { errorName: e.kind || 'Error', message: e.message });
  return h;
}

/* settle a promise and enqueue its reactions as microtasks */
export function settle(rt, prom, state, value) {
  if (prom.state !== 'pending') return;
  prom.state = state;
  prom.value = value;
  for (const r of prom.reactions) {
    rt.microtasks.push({
      label: reactionLabel(r),
      gen: runReaction(rt, r, value, state === 'rejected'),
    });
  }
  prom.reactions = [];
}

function reactionLabel(r) {
  if (r.label) return r.label;
  if (r.cb && r.cb.internal) return 'await — resume function';
  if (r.cb) return `then: ${r.cb.name || 'callback'}()`;
  return r.onError ? 'then: pass error' : 'then: pass value';
}

/* .then machinery — returns a new chained promise */
export function promiseThen(rt, prom, cb, onError, errCb = null) {
  const chained = new JSPromise();
  const reaction = { chained, cb, onError, errCb };
  if (prom.state === 'pending') prom.reactions.push(reaction);
  else rt.microtasks.push({ label: reactionLabel(reaction), gen: runReaction(rt, reaction, prom.value, prom.state === 'rejected') });
  return chained;
}

/* ------------------------------------------------------------------ */
/* Timers / Web API zone                                               */
/* ------------------------------------------------------------------ */

/* abstract ticks: order matters, exact wall-time doesn't */
export const ticksFor = (ms) => Math.max(1, Math.ceil((ms || 0) / 500));

function* setTimeoutNative(rt, args, _this, label) {
  const cb = args[0];
  if (!cb || !(cb instanceof HeapObj) || cb.kind !== 'function') {
    err('TypeError', 'setTimeout expects a callback function');
  }
  const ms = Math.max(0, toNumber(args[1]) || 0);
  const id = rt.timerSeq++;
  rt.webApis.push({
    id,
    kind: 'timer',
    ms,
    ticks: ticksFor(ms),
    cb,
    args: args.slice(2),
    interval: false,
    fires: 0,
    label: `setTimeout(${ms}ms)`,
  });
  yield { type: 'timer-set', id, ms, interval: false, cbName: cb.name };
  return id;
}

function* setIntervalNative(rt, args) {
  const cb = args[0];
  if (!cb || !(cb instanceof HeapObj) || cb.kind !== 'function') {
    err('TypeError', 'setInterval expects a callback function');
  }
  const ms = Math.max(0, toNumber(args[1]) || 0);
  const id = rt.timerSeq++;
  rt.webApis.push({
    id,
    kind: 'timer',
    ms,
    ticks: ticksFor(ms),
    cb,
    args: args.slice(2),
    interval: true,
    fires: 0,
    label: `setInterval(${ms}ms)`,
  });
  yield { type: 'timer-set', id, ms, interval: true, cbName: cb.name };
  return id;
}

function clearTimerNative(rt, args) {
  const id = toNumber(args[0]);
  const idx = rt.webApis.findIndex((a) => a.id === id);
  if (idx >= 0) rt.webApis.splice(idx, 1);
  return undefined;
}

function* fetchNative(rt, args) {
  const url = jsToString(args[0] ?? '');
  const prom = new JSPromise();
  const id = rt.timerSeq++;
  const entry = { id, kind: 'fetch', ms: null, ticks: 2, promise: prom, url, label: `fetch('${url}')` };
  /* optional AbortController support: fetch(url, { signal }) */
  const opts = args[1];
  if (opts instanceof HeapObj) {
    const signal = opts.props.get('signal');
    if (signal instanceof HeapObj && Array.isArray(signal.abortListeners)) {
      entry.signal = signal;
    }
  }
  rt.webApis.push(entry);
  yield { type: 'fetch-start', url, id };
  return prom;
}

/* the driver calls this when a fetch entry's ticks run out */
export function fulfillFetch(rt, entry) {
  const payload = new HeapObj('object', { props: new Map() });
  payload.props.set('ok', true);
  payload.props.set('status', 200);
  payload.props.set('url', entry.url);
  const data = new HeapObj('object', { props: new Map() });
  data.props.set('message', `Simulated response from ${entry.url}`);
  data.props.set('source', 'Web API zone');
  payload.props.set(
    'json',
    makeBoundNative('json', () => resolveToPromise(data), payload)
  );
  settle(rt, entry.promise, 'fulfilled', payload);
}

/* ------------------------------------------------------------------ */
/* Console                                                             */
/* ------------------------------------------------------------------ */

/* console-style formatting: strings bare, collections via inspect */
function consoleFormat(v) {
  if (v instanceof HeapObj || v instanceof JSPromise) return inspect(v, { depth: 2 });
  return jsToString(v);
}

function* consoleNative(rt, args, _this, label, level) {
  const text = args.map(consoleFormat).join(' ');
  rt.console.push({ level, text });
  yield { type: 'console', level, text };
  return undefined;
}

/* ------------------------------------------------------------------ */
/* Builtins table                                                      */
/* ------------------------------------------------------------------ */

let ix = null; // interpreter API — injected once by interpreter.js
export function setupNatives(api) {
  ix = api;
}

export function installGlobals(rt) {
  const g = rt.globalEnv;
  const heap = rt.heap;
  const def = (name, v) => g.declare(name, 'const', v, false, true);

  /* --- console --- */
  const consoleObj = new HeapObj('object', { props: new Map(), builtinName: 'console' });
  for (const level of ['log', 'warn', 'error', 'info']) {
    consoleObj.props.set(
      level,
      makeNative(level, function* (rt2, args, t, label) {
        return yield* consoleNative(rt2, args, t, label, level);
      }, { eventful: true })
    );
  }
  def('console', consoleObj);

  /* --- timers --- */
  def('setTimeout', makeNative('setTimeout', setTimeoutNative, { eventful: true }));
  def('setInterval', makeNative('setInterval', setIntervalNative, { eventful: true }));
  def('clearTimeout', makeNative('clearTimeout', clearTimerNative));
  def('clearInterval', makeNative('clearInterval', clearTimerNative));
  def(
    'queueMicrotask',
    makeNative('queueMicrotask', function* (rt2, args) {
      const cb = args[0];
      if (!cb || !(cb instanceof HeapObj) || cb.kind !== 'function') err('TypeError', 'queueMicrotask expects a function');
      rt2.microtasks.push({ label: `queueMicrotask: ${cb.name || 'callback'}()`, gen: runCallbackGen(rt2, cb, []) });
      yield { type: 'micro-enqueue', label: `queueMicrotask: ${cb.name}` };
      return undefined;
    }, { eventful: true })
  );

  /* --- fetch --- */
  def('fetch', makeNative('fetch', fetchNative, { eventful: true }));

  /* --- requestAnimationFrame — one frame = 1 tick, fires like a task --- */
  def(
    'requestAnimationFrame',
    makeNative('requestAnimationFrame', function* (rt2, args) {
      const cb = args[0];
      if (!cb || !(cb instanceof HeapObj) || cb.kind !== 'function') {
        err('TypeError', 'requestAnimationFrame expects a callback function');
      }
      const id = rt2.timerSeq++;
      rt2.webApis.push({
        id,
        kind: 'raf',
        ms: null,
        ticks: 1,
        cb,
        args: args.slice(1),
        interval: false,
        label: 'requestAnimationFrame()',
      });
      yield { type: 'raf-set', id, cbName: cb.name };
      return id;
    }, { eventful: true })
  );
  def('cancelAnimationFrame', makeNative('cancelAnimationFrame', clearTimerNative));

  /* --- AbortController + AbortSignal --- */
  function makeAbortSignal() {
    const signal = new HeapObj('object', { builtinName: 'AbortSignal', props: new Map() });
    signal.props.set('aborted', false);
    signal.props.set('reason', undefined);
    signal.abortListeners = [];
    signal.props.set(
      'addEventListener',
      makeNative('addEventListener', function* (rt2, sargs) {
        const ev = sargs[0] !== undefined ? jsToString(sargs[0]) : '';
        const cb = sargs[1];
        if (ev === 'abort' && cb instanceof HeapObj && cb.kind === 'function') {
          if (signal.props.get('aborted')) {
            /* registering on an already-aborted signal fires at once */
            rt2.microtasks.push({
              label: `abort listener: ${cb.name || 'callback'}()`,
              gen: runCallbackGen(rt2, cb, [signal.props.get('reason')]),
            });
            yield { type: 'abort-listener-queued', immediate: true };
          } else {
            signal.abortListeners.push(cb);
          }
        }
        return undefined;
      }, { eventful: true })
    );
    signal.props.set(
      'throwIfAborted',
      /* silent native — a plain function, so the throw actually runs
         (a generator body never executes when registered silent) */
      makeNative('throwIfAborted', (rt2) => {
        if (signal.props.get('aborted')) {
          err('AbortError', 'This signal was aborted — throwIfAborted()');
        }
        return undefined;
      })
    );
    return signal;
  }

  const AbortControllerCls = new HeapObj('class', { name: 'AbortController', isBuiltin: true, props: new Map() });
  AbortControllerCls.construct = makeNative(
    'AbortController',
    function* () {
      const signal = makeAbortSignal();
      const ctrl = new HeapObj('object', { builtinName: 'AbortController', props: new Map() });
      ctrl.props.set('signal', signal);
      ctrl.props.set(
        'abort',
        makeNative(
          'abort',
          function* (rt3, aargs) {
            if (signal.props.get('aborted')) return undefined; // idempotent
            signal.props.set('aborted', true);
            signal.props.set('reason', aargs[0]);
            yield {
              type: 'abort',
              reason: aargs[0] !== undefined ? jsToString(aargs[0]) : null,
            };
            /* reject any in-flight fetch bound to this signal */
            for (const api of [...rt3.webApis]) {
              if (api.kind === 'fetch' && api.signal === signal) {
                const idx = rt3.webApis.indexOf(api);
                rt3.webApis.splice(idx, 1);
                settle(rt3, api.promise, 'rejected',
                  errorValue(new EngineError('AbortError', `The operation was aborted — fetch('${api.url}')`)));
                yield { type: 'fetch-aborted', url: api.url };
              }
            }
            /* abort listeners run as microtasks */
            const listeners = signal.abortListeners.splice(0);
            for (const cb of listeners) {
              rt3.microtasks.push({
                label: `abort listener: ${cb.name || 'callback'}()`,
                gen: runCallbackGen(rt3, cb, [signal.props.get('reason')]),
              });
            }
            if (listeners.length > 0) {
              yield { type: 'abort-listeners-queued', count: listeners.length };
            }
            return undefined;
          },
          { eventful: true }
        )
      );
      return ctrl;
    },
    { eventful: true }
  );
  def('AbortController', AbortControllerCls);

  /* --- Promise --- */
  const PromiseCls = new HeapObj('class', { name: 'Promise', isBuiltin: true, props: new Map() });
  PromiseCls.construct = makeNative('Promise', function* (rt2, args) {
    const executor = args[0];
    const prom = new JSPromise();
    if (!executor || !(executor instanceof HeapObj) || executor.kind !== 'function') {
      err('TypeError', 'Promise executor must be a function');
    }
    const resolveN = makeNative('resolve', function* (rt3, rargs) {
      const v = rargs[0];
      const wasPending = prom.state === 'pending';
      settle(rt3, prom, 'fulfilled', v instanceof JSPromise ? v : v);
      if (wasPending) yield { type: 'promise-settle', id: prom.id, state: 'fulfilled', value: v };
      return undefined;
    }, { eventful: true });
    const rejectN = makeNative('reject', function* (rt3, rargs) {
      const wasPending = prom.state === 'pending';
      settle(rt3, prom, 'rejected', rargs[0]);
      if (wasPending) yield { type: 'promise-settle', id: prom.id, state: 'rejected', value: rargs[0] };
      return undefined;
    }, { eventful: true });
    yield* ix.callAny(rt2, executor, [resolveN, rejectN], undefined, 'Promise executor');
    if (prom.state === 'pending') {
      // executor finished without settling — leave pending
    }
    return prom;
  }, { eventful: true });
  PromiseCls.statics = new Map([
    ['resolve', makeNative('resolve', function* (rt2, args) {
      const p = resolveToPromise(args[0]);
      if (p.state === 'fulfilled') yield { type: 'promise-create', state: 'fulfilled', value: args[0] };
      return p;
    }, { eventful: true })],
    ['reject', makeNative('reject', function* (rt2, args) {
      const p = new JSPromise();
      p.state = 'rejected';
      p.value = args[0];
      yield { type: 'promise-create', state: 'rejected', value: args[0] };
      return p;
    }, { eventful: true })],
    ['all', makeNative('all', function* (rt2, args) {
      const list = args[0];
      const items = list && list.kind === 'array' ? list.elements : [];
      const combined = new JSPromise();
      const results = new Array(items.length).fill(undefined);
      let pendingCount = items.length;
      if (items.length === 0) {
        combined.state = 'fulfilled';
        combined.value = new HeapObj('array', { elements: [] });
        heap.reg(combined.value);
        return combined;
      }
      items.forEach((item, i) => {
        const p = resolveToPromise(item);
        if (p.state === 'fulfilled') {
          results[i] = p.value;
          pendingCount -= 1;
          if (pendingCount === 0 && combined.state === 'pending') {
            combined.state = 'fulfilled';
            combined.value = new HeapObj('array', { elements: results });
            heap.reg(combined.value);
          }
        } else {
          p.reactions.push({
            chained: combined,
            label: 'Promise.all — item settled',
            cb: { internal: function* (v) {
              results[i] = v;
              pendingCount -= 1;
              if (pendingCount === 0 && combined.state === 'pending') {
                const arr = new HeapObj('array', { elements: results });
                heap.reg(arr);
                settle(rt2, combined, 'fulfilled', arr);
              }
              return undefined;
            } },
            onError: false,
            noSettle: true,
          });
        }
      });
      return combined;
    }, { eventful: true })],
    ['race', makeNative('race', function* (rt2, args) {
      const list = args[0];
      const items = list && list.kind === 'array' ? list.elements : [];
      const combined = new JSPromise();
      /* empty race stays pending forever — same as real JavaScript */
      for (const item of items) {
        const p = resolveToPromise(item);
        if (p.state !== 'pending') {
          /* already settled — the first settled promise wins */
          settle(rt2, combined, p.state, p.value);
          continue;
        }
        p.reactions.push({
          chained: combined,
          label: 'Promise.race — first settle wins',
          cb: { internal: function* (v, isError) {
            settle(rt2, combined, isError ? 'rejected' : 'fulfilled', v);
            return undefined;
          } },
          onError: true,
          noSettle: true,
        });
      }
      return combined;
    }, { eventful: true })],
    ['allSettled', makeNative('allSettled', function* (rt2, args) {
      const list = args[0];
      const items = list && list.kind === 'array' ? list.elements : [];
      const combined = new JSPromise();
      const results = new Array(items.length).fill(undefined);
      let pendingCount = items.length;
      const record = (i, v, isError) => {
        results[i] = new HeapObj('object', {
          props: new Map(
            isError
              ? [['status', 'rejected'], ['reason', v]]
              : [['status', 'fulfilled'], ['value', v]]
          ),
        });
        pendingCount -= 1;
        if (pendingCount === 0 && combined.state === 'pending') {
          const arr = new HeapObj('array', { elements: results });
          heap.reg(arr);
          for (const r of results) heap.reg(r);
          settle(rt2, combined, 'fulfilled', arr);
        }
      };
      if (items.length === 0) {
        combined.state = 'fulfilled';
        combined.value = new HeapObj('array', { elements: [] });
        heap.reg(combined.value);
        return combined;
      }
      items.forEach((item, i) => {
        const p = resolveToPromise(item);
        if (p.state !== 'pending') {
          record(i, p.value, p.state === 'rejected');
        } else {
          p.reactions.push({
            chained: combined,
            label: 'Promise.allSettled — collect result',
            cb: { internal: function* (v, isError) {
              record(i, v, isError);
              return undefined;
            } },
            onError: true,
            noSettle: true,
          });
        }
      });
      return combined;
    }, { eventful: true })],
  ]);
  def('Promise', PromiseCls);

  /* --- Object --- */
  const ObjectCls = new HeapObj('class', { name: 'Object', isBuiltin: true, props: new Map(), methods: new Map() });
  ObjectCls.statics = new Map([
    ['keys', makeNative('keys', (rt2, args) => {
      const v = args[0];
      const ks = v instanceof HeapObj && v.props ? [...v.props.keys()] : [];
      return rt2.heap.reg(new HeapObj('array', { elements: ks }));
    })],
    ['values', makeNative('values', (rt2, args) => {
      const v = args[0];
      const vs = v instanceof HeapObj && v.props ? [...v.props.values()] : [];
      return rt2.heap.reg(new HeapObj('array', { elements: vs }));
    })],
    ['entries', makeNative('entries', (rt2, args) => {
      const v = args[0];
      const pairs = v instanceof HeapObj && v.props ? [...v.props.entries()].map(([k, val]) => rt2.heap.reg(new HeapObj('array', { elements: [k, val] }))) : [];
      return rt2.heap.reg(new HeapObj('array', { elements: pairs }));
    })],
    ['assign', makeNative('assign', (rt2, args) => {
      const target = args[0];
      if (!(target instanceof HeapObj) || !target.props) err('TypeError', 'Object.assign target must be an object');
      for (const src of args.slice(1)) {
        if (src instanceof HeapObj && src.props) {
          for (const [k, val] of src.props) target.props.set(k, val);
        }
      }
      return target;
    })],
    ['freeze', makeNative('freeze', (rt2, args) => args[0])],
  ]);
  def('Object', ObjectCls);

  /* --- Math / JSON / misc --- */
  const mathObj = new HeapObj('object', { props: new Map(), builtinName: 'Math' });
  const mathFns = {
    floor: (v) => Math.floor(toNumber(v)),
    ceil: (v) => Math.ceil(toNumber(v)),
    round: (v) => Math.round(toNumber(v)),
    trunc: (v) => Math.trunc(toNumber(v)),
    abs: (v) => Math.abs(toNumber(v)),
    sqrt: (v) => Math.sqrt(toNumber(v)),
    pow: (a, b) => Math.pow(toNumber(a), toNumber(b)),
    max: (...a) => Math.max(...a.map(toNumber)),
    min: (...a) => Math.min(...a.map(toNumber)),
    random: () => Math.random(),
    sign: (v) => Math.sign(toNumber(v)),
    log: (v) => Math.log(toNumber(v)),
  };
  for (const [k, f] of Object.entries(mathFns)) {
    mathObj.props.set(k, makeNative(k, (rt2, args) => f(...args)));
  }
  mathObj.props.set('PI', Math.PI);
  def('Math', mathObj);

  const jsonObj = new HeapObj('object', { props: new Map(), builtinName: 'JSON' });
  jsonObj.props.set('stringify', makeNative('stringify', (rt2, args) => jsonStringify(args[0])));
  jsonObj.props.set('parse', makeNative('parse', (rt2, args) => {
    try {
      return fromPlainJSON(JSON.parse(jsToString(args[0])));
    } catch {
      err('SyntaxError', 'JSON.parse: invalid JSON');
    }
  }));
  def('JSON', jsonObj);

  const NumberCls = makeNative('Number', (rt2, args) => (args.length ? toNumber(args[0]) : 0));
  NumberCls.statics = new Map([
    ['parseInt', makeNative('parseInt', (rt2, args) => parseInt(jsToString(args[0]), 10))],
    ['parseFloat', makeNative('parseFloat', (rt2, args) => parseFloat(jsToString(args[0])))],
    ['isNaN', makeNative('isNaN', (rt2, args) => Number.isNaN(toNumber(args[0])))],
    ['isInteger', makeNative('isInteger', (rt2, args) => Number.isInteger(args[0]))],
  ]);
  def('Number', NumberCls);
  def('String', makeNative('String', (rt2, args) => (args.length ? jsToString(args[0]) : '')));
  def('Boolean', makeNative('Boolean', (rt2, args) => toBoolean(args[0])));
  def('Array', makeNative('Array', () => err('Unsupported', 'Array as constructor — use array literals'), {
    eventful: false,
  }));
  rt.globalEnv.vars.get('Array').value.statics = new Map([
    ['isArray', makeNative('isArray', (rt2, args) => args[0] instanceof HeapObj && args[0].kind === 'array')],
  ]);
  def('isNaN', makeNative('isNaN', (rt2, args) => Number.isNaN(toNumber(args[0]))));
  def('parseInt', makeNative('parseInt', (rt2, args) => parseInt(jsToString(args[0]), 10)));

  /* --- Error constructors --- */
  for (const name of ['Error', 'TypeError', 'ReferenceError', 'RangeError', 'SyntaxError']) {
    def(name, makeNative(name, (rt2, args) => {
      const h = new HeapObj('error', { errorName: name, message: args.length ? jsToString(args[0]) : '' });
      heap.reg(h);
      return h;
    }));
  }

  /* --- global fns --- */
  def('structuredClone', makeNative('structuredClone', (rt2, args) => deepCloneValue(rt2, args[0])));
}

export function runCallbackGen(rt, cb, args, thisVal) {
  return ix.callAny(rt, cb, args, thisVal, `${cb.name || 'callback'}()`);
}

/* ------------------------------------------------------------------ */
/* Array / String / Object / Function method tables                    */
/* ------------------------------------------------------------------ */

function requireArray(v, m) {
  if (!(v instanceof HeapObj) || v.kind !== 'array') err('TypeError', `${m} called on a non-array`);
  return v;
}
function requireString(v, m) {
  if (typeof v !== 'string') err('TypeError', `${m} called on a non-string`);
  return v;
}

/* callback-driven → eventful (visible stack frames) */
const arrayEventful = {
  forEach: function* (rt, args, thisVal, label) {
    const arr = requireArray(thisVal, 'forEach');
    const cb = args[0];
    for (let i = 0; i < arr.elements.length; i++) {
      yield* ix.callAny(rt, cb, [arr.elements[i], i, arr], undefined, `${cb.name || 'callback'}()`);
    }
    return undefined;
  },
  map: function* (rt, args, thisVal) {
    const arr = requireArray(thisVal, 'map');
    const cb = args[0];
    const out = rt.heap.reg(new HeapObj('array', { elements: [] }));
    for (let i = 0; i < arr.elements.length; i++) {
      out.elements.push(yield* ix.callAny(rt, cb, [arr.elements[i], i, arr], undefined, `${cb.name || 'callback'}()`));
    }
    return out;
  },
  filter: function* (rt, args, thisVal) {
    const arr = requireArray(thisVal, 'filter');
    const cb = args[0];
    const out = rt.heap.reg(new HeapObj('array', { elements: [] }));
    for (let i = 0; i < arr.elements.length; i++) {
      const keep = yield* ix.callAny(rt, cb, [arr.elements[i], i, arr], undefined, `${cb.name || 'callback'}()`);
      if (toBoolean(keep)) out.elements.push(arr.elements[i]);
    }
    return out;
  },
  find: function* (rt, args, thisVal) {
    const arr = requireArray(thisVal, 'find');
    for (let i = 0; i < arr.elements.length; i++) {
      const hit = yield* ix.callAny(rt, args[0], [arr.elements[i], i, arr], undefined, `${args[0].name || 'callback'}()`);
      if (toBoolean(hit)) return arr.elements[i];
    }
    return undefined;
  },
  findIndex: function* (rt, args, thisVal) {
    const arr = requireArray(thisVal, 'findIndex');
    for (let i = 0; i < arr.elements.length; i++) {
      const hit = yield* ix.callAny(rt, args[0], [arr.elements[i], i, arr], undefined, 'callback()');
      if (toBoolean(hit)) return i;
    }
    return -1;
  },
  some: function* (rt, args, thisVal) {
    const arr = requireArray(thisVal, 'some');
    for (let i = 0; i < arr.elements.length; i++) {
      if (toBoolean(yield* ix.callAny(rt, args[0], [arr.elements[i], i, arr], undefined, 'callback()'))) return true;
    }
    return false;
  },
  every: function* (rt, args, thisVal) {
    const arr = requireArray(thisVal, 'every');
    for (let i = 0; i < arr.elements.length; i++) {
      if (!toBoolean(yield* ix.callAny(rt, args[0], [arr.elements[i], i, arr], undefined, 'callback()'))) return false;
    }
    return true;
  },
  reduce: function* (rt, args, thisVal) {
    const arr = requireArray(thisVal, 'reduce');
    const cb = args[0];
    let acc = args.length > 1 ? args[1] : arr.elements[0];
    for (let i = args.length > 1 ? 0 : 1; i < arr.elements.length; i++) {
      acc = yield* ix.callAny(rt, cb, [acc, arr.elements[i], i, arr], undefined, `${cb.name || 'callback'}()`);
    }
    return acc;
  },
  sort: function* (rt, args, thisVal) {
    const arr = requireArray(thisVal, 'sort');
    const cb = args[0];
    /* simple insertion sort with optional comparator */
    for (let i = 1; i < arr.elements.length; i++) {
      const cur = arr.elements[i];
      let j = i - 1;
      while (j >= 0) {
        let less;
        if (cb) {
          const c = yield* ix.callAny(rt, cb, [arr.elements[j], cur], undefined, 'comparator()');
          less = toNumber(c) < 0;
        } else {
          less = jsToString(arr.elements[j]) <= jsToString(cur);
        }
        if (less) break;
        arr.elements[j + 1] = arr.elements[j];
        j -= 1;
      }
      arr.elements[j + 1] = cur;
    }
    return arr;
  },
};

/* silent ones — instant, no stack frames */
const arraySilent = {
  push: (rt, args, thisVal) => {
    const arr = requireArray(thisVal, 'push');
    arr.elements.push(...args);
    return arr.elements.length;
  },
  pop: (rt, args, thisVal) => {
    const arr = requireArray(thisVal, 'pop');
    return arr.elements.length ? arr.elements.pop() : undefined;
  },
  shift: (rt, args, thisVal) => {
    const arr = requireArray(thisVal, 'shift');
    return arr.elements.length ? arr.elements.shift() : undefined;
  },
  unshift: (rt, args, thisVal) => {
    const arr = requireArray(thisVal, 'unshift');
    arr.elements.unshift(...args);
    return arr.elements.length;
  },
  slice: (rt, args, thisVal) => {
    const arr = requireArray(thisVal, 'slice');
    const a = args.length > 0 ? Math.trunc(toNumber(args[0])) : 0;
    const b = args.length > 1 ? Math.trunc(toNumber(args[1])) : arr.elements.length;
    const out = new HeapObj('array', { elements: arr.elements.slice(a, b) });
    rt.heap.reg(out);
    return out;
  },
  splice: (rt, args, thisVal) => {
    const arr = requireArray(thisVal, 'splice');
    const start = Math.trunc(toNumber(args[0] ?? 0));
    const count = args.length > 1 ? Math.trunc(toNumber(args[1])) : arr.elements.length - start;
    const removed = arr.elements.splice(start, count, ...args.slice(2));
    return rt.heap.reg(new HeapObj('array', { elements: removed }));
  },
  concat: (rt, args, thisVal) => {
    const arr = requireArray(thisVal, 'concat');
    const out = new HeapObj('array', { elements: [...arr.elements] });
    for (const a of args) {
      if (a instanceof HeapObj && a.kind === 'array') out.elements.push(...a.elements);
      else out.elements.push(a);
    }
    rt.heap.reg(out);
    return out;
  },
  indexOf: (rt, args, thisVal) => {
    const arr = requireArray(thisVal, 'indexOf');
    for (let i = 0; i < arr.elements.length; i++) {
      if (args[0] === arr.elements[i] || looseEquals(arr.elements[i], args[0])) return i;
    }
    return -1;
  },
  includes: (rt, args, thisVal) => {
    const arr = requireArray(thisVal, 'includes');
    return arr.elements.some((el) => el === args[0] || looseEquals(el, args[0]));
  },
  join: (rt, args, thisVal) => {
    const arr = requireArray(thisVal, 'join');
    return arr.elements.map((el) => jsToString(el)).join(args[0] === undefined ? ',' : jsToString(args[0]));
  },
  reverse: (rt, args, thisVal) => {
    const arr = requireArray(thisVal, 'reverse');
    arr.elements.reverse();
    return arr;
  },
  at: (rt, args, thisVal) => {
    const arr = requireArray(thisVal, 'at');
    let i = Math.trunc(toNumber(args[0] ?? 0));
    if (i < 0) i += arr.elements.length;
    return arr.elements[i];
  },
};

const stringMethods = {
  toUpperCase: (rt, args, thisVal) => requireString(thisVal, 'toUpperCase').toUpperCase(),
  toLowerCase: (rt, args, thisVal) => requireString(thisVal, 'toLowerCase').toLowerCase(),
  trim: (rt, args, thisVal) => requireString(thisVal, 'trim').trim(),
  slice: (rt, args, thisVal) => {
    const s = requireString(thisVal, 'slice');
    const a = args.length ? Math.trunc(toNumber(args[0])) : 0;
    const b = args.length > 1 ? Math.trunc(toNumber(args[1])) : undefined;
    return s.slice(a, b);
  },
  substring: (rt, args, thisVal) => {
    const s = requireString(thisVal, 'substring');
    return s.substring(Math.trunc(toNumber(args[0] ?? 0)), args.length > 1 ? Math.trunc(toNumber(args[1])) : undefined);
  },
  indexOf: (rt, args, thisVal) => requireString(thisVal, 'indexOf').indexOf(jsToString(args[0] ?? '')),
  includes: (rt, args, thisVal) => requireString(thisVal, 'includes').includes(jsToString(args[0] ?? '')),
  startsWith: (rt, args, thisVal) => requireString(thisVal, 'startsWith').startsWith(jsToString(args[0] ?? '')),
  endsWith: (rt, args, thisVal) => requireString(thisVal, 'endsWith').endsWith(jsToString(args[0] ?? '')),
  split: (rt, args, thisVal) => {
    const s = requireString(thisVal, 'split');
    const parts = args.length === 0 ? [s] : s.split(jsToString(args[0]));
    return rt.heap.reg(new HeapObj('array', { elements: parts }));
  },
  charAt: (rt, args, thisVal) => requireString(thisVal, 'charAt').charAt(Math.trunc(toNumber(args[0] ?? 0))),
  charCodeAt: (rt, args, thisVal) => requireString(thisVal, 'charCodeAt').charCodeAt(Math.trunc(toNumber(args[0] ?? 0))),
  at: (rt, args, thisVal) => {
    const s = requireString(thisVal, 'at');
    let i = Math.trunc(toNumber(args[0] ?? 0));
    if (i < 0) i += s.length;
    return s.at(i);
  },
  repeat: (rt, args, thisVal) => requireString(thisVal, 'repeat').repeat(Math.max(0, Math.trunc(toNumber(args[0] ?? 0)))),
  replace: (rt, args, thisVal) => requireString(thisVal, 'replace').replace(jsToString(args[0] ?? ''), jsToString(args[1] ?? '')),
  replaceAll: (rt, args, thisVal) => requireString(thisVal, 'replaceAll').replaceAll(jsToString(args[0] ?? ''), jsToString(args[1] ?? '')),
  padStart: (rt, args, thisVal) => requireString(thisVal, 'padStart').padStart(Math.trunc(toNumber(args[0] ?? 0)), jsToString(args[1] ?? ' ')),
  padEnd: (rt, args, thisVal) => requireString(thisVal, 'padEnd').padEnd(Math.trunc(toNumber(args[0] ?? 0)), jsToString(args[1] ?? ' ')),
  concat: (rt, args, thisVal) => requireString(thisVal, 'concat') + args.map(jsToString).join(''),
};

const promiseMethods = {
  then: function* (rt, args, thisVal) {
    if (!(thisVal instanceof JSPromise)) err('TypeError', '.then called on a non-promise');
    const cb = args[0] && args[0].kind === 'function' ? args[0] : null;
    const onErr = args[1] && args[1].kind === 'function' ? args[1] : null;
    const chained = promiseThen(rt, thisVal, cb, false, onErr);
    yield { type: 'then-registered', promiseId: thisVal.id, immediate: thisVal.state !== 'pending', cbName: cb ? cb.name : null };
    return chained;
  },
  catch: function* (rt, args, thisVal) {
    if (!(thisVal instanceof JSPromise)) err('TypeError', '.catch called on a non-promise');
    const cb = args[0] && args[0].kind === 'function' ? args[0] : null;
    const chained = promiseThen(rt, thisVal, cb, true);
    yield { type: 'then-registered', promiseId: thisVal.id, immediate: thisVal.state !== 'pending', cbName: cb ? cb.name : null, catch: true };
    return chained;
  },
  finally: function* (rt, args, thisVal) {
    if (!(thisVal instanceof JSPromise)) err('TypeError', '.finally called on a non-promise');
    const cb = args[0] && args[0].kind === 'function' ? args[0] : null;
    const chained = new JSPromise();
    const src = thisVal;
    const reaction = {
      chained,
      cb: cb
        ? {
            internal: function* (v, isError) {
              yield* ix.callAny(rt, cb, [], undefined, `${cb.name}()`);
              if (isError) {
                const e = new EngineError('Throw', inspect(v));
                e.thrownValue = v;
                throw e;
              }
              return v;
            },
          }
        : null,
      onError: false,
      label: 'finally',
    };
    if (src.state === 'pending') src.reactions.push(reaction);
    else rt.microtasks.push({ label: 'finally', gen: runReaction(rt, reaction, src.value, src.state === 'rejected') });
    yield { type: 'then-registered', promiseId: src.id, immediate: src.state !== 'pending', cbName: cb ? `${cb.name} (finally)` : null };
    return chained;
  },
};

function makeBoundPromiseMethod(name, prom) {
  const fn = promiseMethods[name];
  const h = makeNative(name, fn, { eventful: true });
  h.boundThis = prom;
  return h;
}

/* call/apply/bind for user functions — great for this-keyword demos */
const functionMethods = {
  call: function* (rt, args, thisVal) {
    const target = thisVal;
    if (!target || !(target instanceof HeapObj) || target.kind !== 'function') err('TypeError', '.call on non-function');
    return yield* ix.callAny(rt, target, args.slice(1), args[0], `${target.name}.call()`);
  },
  apply: function* (rt, args, thisVal) {
    const target = thisVal;
    if (!target || !(target instanceof HeapObj) || target.kind !== 'function') err('TypeError', '.apply on non-function');
    const list = args[1] && args[1].kind === 'array' ? args[1].elements : [];
    return yield* ix.callAny(rt, target, list, args[0], `${target.name}.apply()`);
  },
  bind: (rt, args, thisVal) => {
    const target = thisVal;
    if (!target || !(target instanceof HeapObj) || target.kind !== 'function') err('TypeError', '.bind on non-function');
    const bound = new HeapObj('function', {
      name: `bound ${target.name}`,
      params: target.params,
      body: target.body,
      env: target.env,
      isArrow: target.isArrow,
      isAsync: target.isAsync,
      thisMode: target.isArrow ? 'lexical' : 'dynamic',
      boundTarget: target,
      boundThis: args[0],
      boundArgs: args.slice(1),
      native: null,
    });
    rt.heap.reg(bound);
    return bound;
  },
};

/* ------------------------------------------------------------------ */
/* Member access resolution — used by the interpreter                  */
/* ------------------------------------------------------------------ */

export function getMemberValue(rt, obj, prop) {
  if (obj === undefined || obj === null) {
    err('TypeError', `Cannot read properties of ${obj === null ? 'null' : 'undefined'} (reading '${prop}')`);
  }
  if (typeof obj === 'string') {
    if (prop === 'length') return obj.length;
    if (prop in stringMethods) return makeBoundNative(prop, stringMethods[prop], obj);
    err('TypeError', `str.${prop} is not a function`);
  }
  if (typeof obj === 'number' || typeof obj === 'boolean') {
    err('TypeError', `.${prop} is not supported on ${typeof obj} values`);
  }
  if (obj instanceof JSPromise) {
    if (prop in promiseMethods) return makeBoundPromiseMethod(prop, obj);
    err('TypeError', `promise.${prop} is not a function`);
  }
  if (obj instanceof HeapObj) {
    switch (obj.kind) {
      case 'array': {
        if (prop === 'length') return obj.elements.length;
        if (arrayEventful[prop]) return makeBoundNative(prop, arrayEventful[prop], obj, { eventful: true });
        if (arraySilent[prop]) return makeBoundNative(prop, arraySilent[prop], obj);
        if (/^\d+$/.test(prop)) return obj.elements[Number(prop)];
        err('TypeError', `arr.${prop} is not a function`);
        break;
      }
      case 'function': {
        if (prop === 'name') return obj.name;
        if (obj.statics && obj.statics.has(prop)) return obj.statics.get(prop);
        if (prop in functionMethods) return makeBoundNative(prop, functionMethods[prop], obj, { eventful: true });
        if (obj.props && obj.props.has(prop)) return obj.props.get(prop);
        return undefined;
      }
      case 'class': {
        if (obj.statics && obj.statics.has(prop)) return obj.statics.get(prop);
        if (obj.methods && obj.methods.has(prop)) return obj.methods.get(prop);
        return undefined;
      }
      case 'instance': {
        if (obj.props.has(prop)) return obj.props.get(prop);
        if (obj.cls && obj.cls.methods && obj.cls.methods.has(prop)) {
          return obj.cls.methods.get(prop); // this binding happens at the call site
        }
        return undefined;
      }
      case 'error': {
        if (prop === 'message') return obj.message;
        if (prop === 'name') return obj.errorName;
        return undefined;
      }
      case 'generator': {
        if (obj.props && obj.props.has(prop)) return obj.props.get(prop);
        if (prop === 'name') return obj.name;
        return undefined;
      }
      case 'object': {
        if (obj.builtinName === 'console' || obj.builtinName === 'Math' || obj.builtinName === 'JSON') {
          return obj.props.get(prop);
        }
        if (obj.props.has(prop)) return obj.props.get(prop);
        return undefined;
      }
      default:
        return undefined;
    }
  }
  return undefined;
}

export function setMemberValue(rt, obj, prop, value) {
  if (obj === undefined || obj === null) {
    err('TypeError', `Cannot set properties of ${obj === null ? 'null' : 'undefined'}`);
  }
  if (obj instanceof HeapObj) {
    if (obj.kind === 'array') {
      if (prop === 'length') {
        const n = Math.trunc(toNumber(value));
        obj.elements.length = n;
        return value;
      }
      if (/^\d+$/.test(prop)) {
        obj.elements[Number(prop)] = value;
        return value;
      }
      err('TypeError', `Cannot set '${prop}' on an array`);
    }
    if (obj.kind === 'instance' || obj.kind === 'object' || obj.kind === 'function' || obj.kind === 'class') {
      if (obj.cls && obj.kind === 'instance') {
        obj.props.set(prop, value);
        return value;
      }
      obj.props.set(prop, value);
      return value;
    }
    err('TypeError', `Cannot set '${prop}' on this value`);
  }
  err('TypeError', `Cannot set '${prop}' on a primitive`);
}

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

export function jsonStringify(v, seen = new Set()) {
  if (v === undefined) return undefined;
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : 'null';
  if (typeof v === 'boolean') return String(v);
  if (typeof v === 'string') return JSON.stringify(v);
  if (v === null) return 'null';
  if (v instanceof HeapObj) {
    if (seen.has(v)) return undefined;
    seen.add(v);
    if (v.kind === 'array') return `[${v.elements.map((el) => jsonStringify(el, seen) ?? 'null').join(',')}]`;
    if (v.kind === 'object' || v.kind === 'instance') {
      const parts = [];
      for (const [k, val] of v.props) {
        const s = jsonStringify(val, seen);
        if (s !== undefined) parts.push(`${JSON.stringify(k)}:${s}`);
      }
      return `{${parts.join(',')}}`;
    }
    return undefined;
  }
  return undefined;
}

function fromPlainJSON(v) {
  if (v === null || typeof v !== 'object') return v;
  if (Array.isArray(v)) {
    const arr = new HeapObj('array', { elements: v.map(fromPlainJSON) });
    return arr;
  }
  const obj = new HeapObj('object', { props: new Map() });
  for (const [k, val] of Object.entries(v)) obj.props.set(k, fromPlainJSON(val));
  return obj;
}

export function deepCloneValue(rt, v, seen = new Map()) {
  if (v instanceof HeapObj) {
    if (seen.has(v)) return seen.get(v);
    if (v.kind === 'array') {
      const out = rt.heap.reg(new HeapObj('array', { elements: [] }));
      seen.set(v, out);
      out.elements = v.elements.map((el) => deepCloneValue(rt, el, seen));
      return out;
    }
    if (v.kind === 'object' || v.kind === 'instance') {
      const out = rt.heap.reg(new HeapObj(v.kind, { props: new Map(), cls: v.cls || null }));
      seen.set(v, out);
      for (const [k, val] of v.props) out.props.set(k, deepCloneValue(rt, val, seen));
      return out;
    }
    return v;
  }
  return v;
}
