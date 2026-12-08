/* Quiz bank golden test — run with: bun scripts/quiz-verify.mjs       */
/* Runs every quiz question through the REAL playground engine and     */
/* compares the console output with the `expected` field.              */
import { compile } from '../src/lib/playground/index.js';
import { quizQuestions } from '../src/data/quizBank.js';

let pass = 0;
let fail = 0;
const failures = [];

for (const q of quizQuestions) {
  try {
    const { steps, error } = compile(q.code);
    if (error && steps.length === 0) {
      if (q.expectedError === error.kind) {
        pass++;
        console.log(`  ✓ ${q.id} (syntax/compile ${error.kind} as expected)`);
      } else {
        fail++;
        failures.push(`${q.id}: compile error ${error.kind}: ${error.message} — wanted ${q.expectedError || 'no error'}`);
      }
      continue;
    }
    const last = steps[steps.length - 1];
    const output = steps.flatMap((s) => (s.highlightOutput ? [s.highlightOutput] : []));
    const problems = [];
    if (last.error && !q.expectedError) {
      problems.push(`unexpected end error ${last.error.kind}: ${last.error.message}`);
    }
    if (q.expectedError) {
      if (!last.error) problems.push(`expected ${q.expectedError}, got none`);
      else if (last.error.kind !== q.expectedError) {
        problems.push(`error kind ${last.error.kind}, wanted ${q.expectedError}`);
      }
    }
    if (q.expected && JSON.stringify(output) !== JSON.stringify(q.expected)) {
      problems.push(`output mismatch — got ${JSON.stringify(output)} want ${JSON.stringify(q.expected)}`);
    }
    if (problems.length) {
      fail++;
      failures.push(`${q.id}: ${problems.join(' | ')}`);
    } else {
      pass++;
      console.log(`  ✓ ${q.id} (${steps.length} steps)`);
    }
  } catch (e) {
    fail++;
    failures.push(`${q.id}: THREW ${e.message}`);
  }
}

console.log(`\n=== quiz bank: ${pass} passed, ${fail} failed ===`);
if (failures.length) {
  console.log('\nFAILURES:');
  for (const f of failures) console.log('  ✗ ' + f);
  process.exit(1);
}
