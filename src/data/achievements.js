/* ------------------------------------------------------------------ */
/* Achievements — unlockable badges built from progress the learner    */
/* already has in the store: visited topics, completed topics and      */
/* Quiz Arena stats. Nothing here is stored separately — every badge   */
/* is DERIVED from existing persisted state, so there is nothing new   */
/* to sync or clean up.                                                */
/*                                                                     */
/* Each badge:                                                         */
/*   { id, title, description, tier, icon, check(stats) }              */
/* check() returns { earned, value, target } — value/target drive the  */
/* progress bar on locked badges.                                      */
/* ------------------------------------------------------------------ */

import {
  Footprints,
  Brain,
  Swords,
  Compass,
  GraduationCap,
  Medal,
  Target,
  Map,
  BookCheck,
  Crosshair,
  Crown,
  Star,
} from 'lucide-react';

function done(earned, value, target) {
  return { earned, value, target };
}

export const TIERS = {
  bronze: {
    label: 'Bronze',
    chip: 'bg-gradient-to-br from-[#c98a4b] to-[#8f5a28] text-white',
    ring: 'ring-[#c98a4b]/40',
    glow: 'shadow-[0_10px_30px_-10px_rgba(201,138,75,0.55)]',
    text: 'text-[#e3a869]',
  },
  silver: {
    label: 'Silver',
    chip: 'bg-gradient-to-br from-slate-300 to-slate-500 text-white',
    ring: 'ring-slate-400/40',
    glow: 'shadow-[0_10px_30px_-10px_rgba(148,163,184,0.55)]',
    text: 'text-slate-300',
  },
  gold: {
    label: 'Gold',
    chip: 'bg-gradient-to-br from-amber-300 to-amber-600 text-white',
    ring: 'ring-amber-400/40',
    glow: 'shadow-[0_10px_30px_-10px_rgba(251,191,36,0.55)]',
    text: 'text-amber-400',
  },
};

/* stats = {
     visitedCount, completedCount, totalTopics,
     quiz: { answered, correct, plays, bestPct }
   }                                                                  */
export const ACHIEVEMENTS = [
  /* ---------------- bronze ---------------- */
  {
    id: 'first-steps',
    title: 'First Steps',
    titleUr: 'Pehle Kadam',
    description: 'Open your first topic visualizer.',
    descriptionUr: 'Apne pehla topic visualizer kholo.',
    tier: 'bronze',
    icon: Footprints,
    check: (s) => done(s.visitedCount >= 1, s.visitedCount, 1),
  },
  {
    id: 'sharp-memory',
    title: 'Sharp Memory',
    titleUr: 'Tez Yaaddasht',
    description: 'Mark your first topic as completed.',
    descriptionUr: 'Apne pehla topic complete mark karo.',
    tier: 'bronze',
    icon: Brain,
    check: (s) => done(s.completedCount >= 1, s.completedCount, 1),
  },
  {
    id: 'first-duel',
    title: 'First Duel',
    titleUr: 'Pehla Duel',
    description: 'Play one round in the Quiz Arena.',
    descriptionUr: 'Quiz Arena mein ek round khelo.',
    tier: 'bronze',
    icon: Swords,
    check: (s) => done(s.quiz.plays >= 1, s.quiz.plays, 1),
  },

  /* ---------------- silver ---------------- */
  {
    id: 'explorer',
    title: 'Explorer',
    titleUr: 'Explorer',
    description: 'Visit 8 different topics.',
    descriptionUr: '8 alag alag topics visit karo.',
    tier: 'silver',
    icon: Compass,
    check: (s) => done(s.visitedCount >= 8, s.visitedCount, 8),
  },
  {
    id: 'scholar',
    title: 'Scholar',
    titleUr: 'Scholar',
    description: 'Complete 5 topics.',
    descriptionUr: '5 topics complete karo.',
    tier: 'silver',
    icon: GraduationCap,
    check: (s) => done(s.completedCount >= 5, s.completedCount, 5),
  },
  {
    id: 'quiz-regular',
    title: 'Quiz Regular',
    titleUr: 'Quiz Regular',
    description: 'Play 5 quiz rounds.',
    descriptionUr: '5 quiz rounds khelo.',
    tier: 'silver',
    icon: Medal,
    check: (s) => done(s.quiz.plays >= 5, s.quiz.plays, 5),
  },
  {
    id: 'ten-facts',
    title: 'Ten Straight Facts',
    titleUr: 'Das Sahi Jawab',
    description: 'Answer 10 quiz questions correctly.',
    descriptionUr: '10 quiz sawalat sahi jawab do.',
    tier: 'silver',
    icon: Target,
    check: (s) => done(s.quiz.correct >= 10, s.quiz.correct, 10),
  },

  /* ---------------- gold ---------------- */
  {
    id: 'grand-tour',
    title: 'Grand Tour',
    titleUr: 'Grand Tour',
    description: `Visit all ${'{N}'} topics.`,
    descriptionUr: `Saare ${'{N}'} topics visit karo.`,
    tier: 'gold',
    icon: Map,
    check: (s) => done(s.visitedCount >= s.totalTopics, s.visitedCount, s.totalTopics),
  },
  {
    id: 'full-syllabus',
    title: 'Full Syllabus',
    titleUr: 'Poora Syllabus',
    description: `Complete all ${'{N}'} topics.`,
    descriptionUr: `Saare ${'{N}'} topics complete karo.`,
    tier: 'gold',
    icon: BookCheck,
    check: (s) => done(s.completedCount >= s.totalTopics, s.completedCount, s.totalTopics),
  },
  {
    id: 'sharp-shooter',
    title: 'Sharp Shooter',
    titleUr: 'Sharp Shooter',
    description: 'Score 80% or better in a quiz round.',
    descriptionUr: 'Quiz round mein 80% ya usse behtar score karo.',
    tier: 'gold',
    icon: Crosshair,
    check: (s) => done(s.quiz.bestPct >= 80, Math.min(s.quiz.bestPct, 100), 80),
  },
  {
    id: 'flawless',
    title: 'Flawless',
    titleUr: 'Flawless',
    description: 'Score a perfect 100% in a quiz round.',
    descriptionUr: 'Quiz round mein poora 100% score karo.',
    tier: 'gold',
    icon: Crown,
    check: (s) => done(s.quiz.bestPct >= 100, s.quiz.bestPct, 100),
  },
  {
    id: 'half-century',
    title: 'Half Century',
    titleUr: 'Half Century',
    description: 'Answer 50 quiz questions correctly.',
    descriptionUr: '50 quiz sawalat sahi jawab do.',
    tier: 'gold',
    icon: Star,
    check: (s) => done(s.quiz.correct >= 50, s.quiz.correct, 50),
  },
];

/* totalTopics isn't known at module load without the registry — the
   panel fills it in. Descriptions above use a "{N}" placeholder that
   the panel renders with the real topic count.                        */
export function formatDescription(text, totalTopics) {
  return text.replace('{N}', String(totalTopics));
}
