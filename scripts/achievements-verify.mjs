/* Verify achievements: check() functions, tier grouping, progress math */
import { ACHIEVEMENTS, TIERS, formatDescription } from '../src/data/achievements.js';

let pass = 0;
let fail = 0;

function assert(name, cond) {
  if (cond) {
    pass += 1;
    console.log(`  ✓ ${name}`);
  } else {
    fail += 1;
    console.error(`  ✗ ${name}`);
  }
}

/* fake stats */
const fresh = {
  visitedCount: 0,
  completedCount: 0,
  totalTopics: 19,
  quiz: { answered: 0, correct: 0, plays: 0, bestPct: 0 },
};
const mid = {
  visitedCount: 8,
  completedCount: 5,
  totalTopics: 19,
  quiz: { answered: 14, correct: 11, plays: 5, bestPct: 80 },
};
const max = {
  visitedCount: 19,
  completedCount: 19,
  totalTopics: 19,
  quiz: { answered: 60, correct: 52, plays: 12, bestPct: 100 },
};

const byId = (stats) =>
  Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a.check(stats)]));

console.log('— fresh learner: only nothing earned —');
const f = byId(fresh);
assert('all 12 badges defined', ACHIEVEMENTS.length === 12);
assert('fresh: zero earned', Object.values(f).every((r) => !r.earned));
assert('first-steps target=1', f['first-steps'].target === 1);

console.log('— mid learner —');
const m = byId(mid);
assert('first-steps earned', m['first-steps'].earned);
assert('sharp-memory earned', m['sharp-memory'].earned);
assert('first-duel earned (5 plays)', m['first-duel'].earned);
assert('explorer earned (8 visited)', m['explorer'].earned);
assert('scholar earned (5 completed)', m['scholar'].earned);
assert('quiz-regular earned (5 plays)', m['quiz-regular'].earned);
assert('ten-facts earned (11 correct)', m['ten-facts'].earned);
assert('grand-tour NOT earned (8/19)', !m['grand-tour'].earned && m['grand-tour'].value === 8);
assert('sharp-shooter earned (bestPct 80)', m['sharp-shooter'].earned);
assert('flawless NOT earned (bestPct 80)', !m['flawless'].earned);
assert('half-century NOT earned (11/50)', !m['half-century'].earned && m['half-century'].value === 11);

console.log('— maximal learner —');
const x = byId(max);
assert('all 12 earned', Object.values(x).every((r) => r.earned));

console.log('— structure —');
assert('tiers present: bronze/silver/gold', ['bronze', 'silver', 'gold'].every((t) => ACHIEVEMENTS.some((a) => a.tier === t)));
assert('TIERS metadata for each tier', Object.keys(TIERS).length === 3);
assert('every badge has unique id', new Set(ACHIEVEMENTS.map((a) => a.id)).size === 12);
assert('every badge has icon + title + description', ACHIEVEMENTS.every((a) => a.icon && a.title && a.description));
assert('formatDescription fills {N}', formatDescription('Visit all {N} topics.', 19).includes('19'));

console.log(`\n=== ${pass} passed, ${fail} failed ===`);
process.exit(fail > 0 ? 1 : 0);
