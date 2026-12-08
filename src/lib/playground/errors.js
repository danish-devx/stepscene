/* ------------------------------------------------------------------ */
/* Engine errors — carrying a JS error kind + optional source line.    */
/* ------------------------------------------------------------------ */
export class EngineError extends Error {
  constructor(kind, message, line = null) {
    super(message);
    this.name = 'EngineError';
    this.kind = kind; // 'ReferenceError' | 'TypeError' | 'RangeError' | 'SyntaxError' | 'Unsupported' | 'Engine'
    this.line = line;
  }
}

/* control-flow signals — used as exceptions through the yield* chain  */
export class ReturnSig {
  constructor(value) {
    this.value = value;
  }
}
export class BreakSig {}
export class ContinueSig {}
