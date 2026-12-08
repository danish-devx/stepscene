/* ------------------------------------------------------------------ */
/* Lightweight JS tokenizer for the code panel — no deps, per-line.    */
/* ------------------------------------------------------------------ */

const KEYWORDS = new Set([
  'var', 'let', 'const', 'function', 'return', 'if', 'else', 'for', 'while',
  'do', 'new', 'this', 'class', 'extends', 'super', 'try', 'catch', 'finally',
  'throw', 'typeof', 'instanceof', 'await', 'async', 'yield', 'import',
  'export', 'from', 'default', 'of', 'in', 'delete', 'void', 'null',
  'undefined', 'true', 'false', 'break', 'continue', 'case', 'switch',
  'static', 'get', 'set',
]);

export function tokenizeLine(line) {
  const tokens = [];
  let i = 0;
  const push = (text, type) => {
    if (text) tokens.push({ text, type });
  };

  while (i < line.length) {
    const rest = line.slice(i);

    /* single-line comment */
    if (rest.startsWith('//')) {
      push(rest, 'comment');
      break;
    }

    /* strings */
    const str =
      rest.match(/^`(?:[^`\\]|\\.)*`/) ||
      rest.match(/^'(?:[^'\\]|\\.)*'/) ||
      rest.match(/^"(?:[^"\\]|\\.)*"/);
    if (str) {
      push(str[0], 'string');
      i += str[0].length;
      continue;
    }

    /* numbers */
    const num = rest.match(/^0x[\da-fA-F]+|^\d+(\.\d+)?/);
    if (num) {
      push(num[0], 'number');
      i += num[0].length;
      continue;
    }

    /* identifiers */
    const id = rest.match(/^[A-Za-z_$][\w$]*/);
    if (id) {
      const word = id[0];
      let j = i + word.length;
      while (j < line.length && line[j] === ' ') j += 1;
      const isCall = line[j] === '(';
      if (KEYWORDS.has(word)) push(word, 'keyword');
      else if (isCall) push(word, 'function');
      else push(word, 'default');
      i += word.length;
      continue;
    }

    /* operators */
    const op = rest.match(
      /^(=>|===|!==|\*\*|\.\.\.|&&|\|\||\?\?|\+\+|--|[+\-*/%=<>!?:&|]+)/
    );
    if (op) {
      push(op[0], 'operator');
      i += op[0].length;
      continue;
    }

    /* anything else = punctuation */
    push(line[i], 'punct');
    i += 1;
  }

  return tokens;
}
