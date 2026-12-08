'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

/* ------------------------------------------------------------------ */
/* Routing is real now: /, /topic/[slug], /playground, /quiz — handled */
/* by the Next.js App Router (see src/app + src/lib/useNav.js). This   */
/* store only holds app state: player, progress, shell UI, language.   */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* Visualizer player state                                             */
/* ------------------------------------------------------------------ */
const player = {
  stepIndex: 0,
  playing: false,
  speed: 1, // 0.5 | 1 | 2
};

export const useStore = create(
  persist(
    (set, get) => ({
      /* ---------------- progress helpers ---------------- */
      markVisited: (slug) =>
        set((s) => ({ visited: { ...s.visited, [slug]: true } })),
      clearPlaygroundSeed: () => set({ playgroundSeed: null }),

      /* ---------------- playground hand-off (in-memory) ---------------- */
      playgroundSeed: null,

      /* ---------------- quiz arena stats (persisted) ---------------- */
      quizStats: { answered: 0, correct: 0, plays: 0, bestPct: 0 },
      recordQuizAnswer: (wasCorrect) =>
        set((s) => ({
          quizStats: {
            ...s.quizStats,
            answered: s.quizStats.answered + 1,
            correct: s.quizStats.correct + (wasCorrect ? 1 : 0),
          },
        })),
      recordQuizPlay: (pct) =>
        set((s) => ({
          quizStats: {
            ...s.quizStats,
            plays: s.quizStats.plays + 1,
            bestPct: Math.max(s.quizStats.bestPct, pct),
          },
        })),

      /* ---------------- player ---------------- */
      ...player,
      play: () => set({ playing: true }),
      pause: () => set({ playing: false }),
      togglePlay: () => set((s) => ({ playing: !s.playing })),
      setSpeed: (speed) => set({ speed }),
      setStep: (i, total) =>
        set({ stepIndex: Math.max(0, Math.min(i, total - 1)) }),
      stepForward: (total) =>
        set((s) => ({ stepIndex: Math.min(s.stepIndex + 1, total - 1) })),
      stepBack: () => set((s) => ({ stepIndex: Math.max(s.stepIndex - 1, 0) })),
      resetPlayer: () => set({ ...resetPlayer() }),

      /* ---------------- shell UI (sidebar / search) ---------------- */
      sidebarPinned: true, // locked = expanded & pushes content, unlocked = slim rail + hover flyout
      searchOpen: false,
      setSearchOpen: (v) => set({ searchOpen: v }),
      toggleSidebarPinned: () => {
        const next = !get().sidebarPinned;
        set({ sidebarPinned: next });
        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem('stepscene-sidebar-pinned', next ? '1' : '0');
          } catch (e) {
            /* private mode */
          }
        }
      },
      hydrateSidebar: () => {
        if (typeof window === 'undefined') return;
        try {
          const v = localStorage.getItem('stepscene-sidebar-pinned');
          if (v !== null) set({ sidebarPinned: v === '1' });
        } catch (e) {
          /* ignore */
        }
      },

      /* ---------------- theme (dark / light) ---------------- */
      theme: 'dark', // dark = Madison night (default) · light = Madison day
      toggleTheme: () => {
        const next = get().theme === 'dark' ? 'light' : 'dark';
        set({ theme: next });
        if (typeof window !== 'undefined') {
          const root = document.documentElement.classList;
          root.toggle('dark', next === 'dark');
          root.toggle('light', next === 'light');
          try {
            localStorage.setItem('stepscene-theme', next);
          } catch (e) {
            /* private mode */
          }
        }
      },
      hydrateTheme: () => {
        if (typeof window === 'undefined') return;
        try {
          const v = localStorage.getItem('stepscene-theme') || 'dark';
          set({ theme: v });
          const root = document.documentElement.classList;
          root.toggle('dark', v === 'dark');
          root.toggle('light', v === 'light');
        } catch (e) {
          /* ignore */
        }
      },

      /* ---------------- language (English / Roman Urdu) ----------------
         Narrations ship in both voices already (narration = English,
         simple = Roman Urdu) — this setting decides which one leads in
         the NarrationBox and which voice the site chrome uses.          */
      lang: 'en',
      toggleLang: () => {
        const next = get().lang === 'en' ? 'roman' : 'en';
        set({ lang: next });
        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem('stepscene-lang', next);
          } catch (e) {
            /* private mode */
          }
        }
      },
      hydrateLang: () => {
        if (typeof window === 'undefined') return;
        try {
          const v = localStorage.getItem('stepscene-lang');
          if (v === 'en' || v === 'roman') set({ lang: v });
        } catch (e) {
          /* ignore */
        }
      },

      /* ---------------- progress (persisted) ---------------- */
      visited: {},
      completed: {},
      markCompleted: (slug) =>
        set((s) => ({ completed: { ...s.completed, [slug]: true } })),
      markUncompleted: (slug) =>
        set((s) => {
          const next = { ...s.completed };
          delete next[slug];
          return { completed: next };
        }),
    }),
    {
      name: 'stepscene-progress',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        visited: state.visited,
        completed: state.completed,
        quizStats: state.quizStats,
      }),
    }
  )
);

function resetPlayer() {
  return { stepIndex: 0, playing: false };
}
