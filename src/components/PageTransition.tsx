"use client";

import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

const COVER_MS = 400; // le rideau monte
const REVEAL_MS = 550; // il finit de monter et découvre la page

export default function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const curtain = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const prevPath = useRef(pathname);
  const busy = useRef(false);
  const safety = useRef(0);

  // Le rideau découvre la nouvelle page
  const reveal = useCallback(() => {
    const c = curtain.current;
    const m = mark.current;
    if (!c || !m) return;
    c.getAnimations().forEach((a) => a.cancel());
    m.getAnimations().forEach((a) => a.cancel());

    // On repart de « page couverte » pour qu'il n'y ait aucun clignotement
    c.style.transform = "translateY(0)";
    m.style.opacity = "1";

    const slide = c.animate(
      [{ transform: "translateY(0)" }, { transform: "translateY(-100%)" }],
      { duration: REVEAL_MS, easing: "cubic-bezier(0.7, 0, 0.2, 1)", fill: "forwards" }
    );
    m.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" });

    slide.finished
      .then(() => {
        c.style.transform = "translateY(100%)";
        m.style.opacity = "0";
        c.getAnimations().forEach((a) => a.cancel());
        m.getAnimations().forEach((a) => a.cancel());
        c.style.pointerEvents = "none";
        busy.current = false;
      })
      .catch(() => {});
  }, []);

  // La page a changé : on découvre
  useLayoutEffect(() => {
    if (prevPath.current === pathname) return;
    prevPath.current = pathname;
    window.clearTimeout(safety.current);
    reveal();
  }, [pathname, reveal]);

  // On intercepte les clics sur les liens internes
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    const go = (href: string) => {
      const c = curtain.current;
      const m = mark.current;
      if (!c || !m) {
        router.push(href);
        return;
      }
      busy.current = true;
      c.style.pointerEvents = "auto";

      const slide = c.animate(
        [{ transform: "translateY(100%)" }, { transform: "translateY(0)" }],
        { duration: COVER_MS, easing: "cubic-bezier(0.7, 0, 0.2, 1)", fill: "forwards" }
      );
      m.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, delay: 150, fill: "forwards" });

      slide.finished
        .then(() => {
          router.push(href);
          // Sécurité : si la page ne change pas, on libère l'écran au bout de 4 s
          safety.current = window.setTimeout(reveal, 4000);
        })
        .catch(() => {});
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const a = (e.target as Element | null)?.closest?.("a");
      if (!(a instanceof HTMLAnchorElement)) return;
      if (a.target && a.target !== "_self") return;
      if (a.hasAttribute("download")) return;

      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      // Même page (ancre, filtres) : pas de transition
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;

      e.preventDefault();
      e.stopPropagation();
      if (busy.current) return;
      go(url.pathname + url.search + url.hash);
    };

    // « true » = on passe avant les gestionnaires de Next.js
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router, reveal]);

  return (
    <div
      ref={curtain}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center bg-[#0a0a0a]"
      style={{ transform: "translateY(100%)" }}
    >
      <div ref={mark} style={{ opacity: 0 }}>
        <svg viewBox="0 0 200 200" width="64" height="64" fill="#fff">
          <path d="M33 33H80V41H41V80H33Z" />
          <path d="M167 33H120V41H159V80H167Z" />
          <path d="M33 167H80V159H41V120H33Z" />
          <path d="M167 167H120V159H159V120H167Z" />
          <path d="M63 70H89L76 93Z" />
          <path d="M111 70H137L124 93Z" />
          <path d="M87 113H113L100 138Z" />
        </svg>
      </div>
    </div>
  );
}