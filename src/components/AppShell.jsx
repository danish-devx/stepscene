"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import Sidebar from "@/components/layout/Sidebar";
import Footer from "@/components/layout/Footer";
import SearchDialog from "@/components/dashboard/SearchDialog";

/* ------------------------------------------------------------------ */
/* App shell — sidebar, footer, search dialog, smooth scrolling.       */
/* Pages themselves are real Next.js routes (/, /topic/[slug],         */
/* /playground, /quiz) and arrive here as `children`.                  */
/* ------------------------------------------------------------------ */
export default function AppShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const hydrateSidebar = useStore((s) => s.hydrateSidebar);
  const hydrateTheme = useStore((s) => s.hydrateTheme);
  const hydrateLang = useStore((s) => s.hydrateLang);
  const pinned = useStore((s) => s.sidebarPinned);
  const searchOpen = useStore((s) => s.searchOpen);
  const setSearchOpen = useStore((s) => s.setSearchOpen);
  const lenisRef = useRef(null);

  /* ---------------- legacy hash-link redirect ----------------
     Old shared/bookmarked URLs of the hash-router era still work:
       site.com/#/topic/closures   → site.com/topic/closures
       site.com/#/playground?c=…   → site.com/playground?c=…
       site.com/#/quiz             → site.com/quiz               */
  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = window.location.hash;
    if (!raw.startsWith("#/")) return;
    const path = raw.replace(/^#\//, "");
    const [routePart, queryPart] = path.split("?");
    const parts = routePart.split("/").filter(Boolean);
    const [head, sub] = parts;
    const qs = queryPart ? `?${queryPart}` : "";
    if (head === "topic" && sub) {
      router.replace(`/topic/${sub}`);
    } else if (head === "playground") {
      router.replace(`/playground${qs}`);
    } else if (head === "quiz") {
      router.replace("/quiz");
    } else if (head) {
      router.replace("/");
    }
  }, [router]);

  /* ---------------- restore sidebar lock state + theme + language ---------------- */
  useEffect(() => {
    hydrateSidebar();
    hydrateTheme();
    hydrateLang();
  }, [hydrateSidebar, hydrateTheme, hydrateLang]);

  /* ---------------- global shortcuts ---------------- */
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(!useStore.getState().searchOpen);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setSearchOpen]);

  /* ---------------- Lenis smooth scroll + GSAP ticker ---------------- */
  useEffect(() => {
    let cleanup = () => {};
    let cancelled = false;
    (async () => {
      const [{ default: Lenis }, { gsap }, { ScrollTrigger }] =
        await Promise.all([
          import("lenis"),
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
      lenisRef.current = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      const raf = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      cleanup = () => {
        gsap.ticker.remove(raf);
        lenis.destroy();
        ScrollTrigger.getAll().forEach((t) => t.kill());
      };
    })();
    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  /* scroll to top on route change */
  useEffect(() => {
    if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      {/* content — shifts with sidebar lock state (locked = full width, unlocked = rail width) */}
      <div
        className={`flex min-h-screen flex-col transition-[padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          pinned ? "lg:pl-[272px]" : "lg:pl-16"
        }`}
      >
        <main className="flex-1">{children}</main>
        <Footer />
      </div>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  );
}
