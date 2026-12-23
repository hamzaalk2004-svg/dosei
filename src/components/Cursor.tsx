"use client";

import { useEffect, useRef } from "react";

const INTERACTIVE = "a, button, [role='button'], summary, select, label";

export default function Cursor() {
  const wrap = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Uniquement avec une vraie souris : rien sur téléphone
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const el = wrap.current!;
    const inner = logo.current!;
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.classList.add("has-cursor");

    let x = -100;
    let y = -100;
    let cx = x;
    let cy = y;
    let scale = 1;
    let target = 1;
    let speed = 1; // vitesse du balancement
    let speedTarget = 1;
    let angle = 0;
    let down = false;
    let seen = false;
    let raf = 0;
    let last = performance.now();

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      if (!seen) {
        seen = true;
        cx = x;
        cy = y;
      }
      const t = e.target as Element | null;
      // Photo produit (elle a son propre curseur) et champs de texte : on cache le logo
      const hide = Boolean(t?.closest?.("[data-own-cursor], input, textarea"));
      el.style.opacity = hide ? "0" : "1";
      const hovering = Boolean(t?.closest?.(INTERACTIVE));
      target = hovering ? 1.6 : 1;
      speedTarget = hovering ? 4 : 1;
    };
    const onDown = () => (down = true);
    const onUp = () => (down = false);
    const onLeave = () => (el.style.opacity = "0");

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      cx += (x - cx) * 0.35;
      cy += (y - cy) * 0.35;
      scale += (target * (down ? 0.8 : 1) - scale) * 0.2;
      speed += (speedTarget - speed) * 0.1;

      if (!reduce) angle += dt * 2.2 * speed;
      // Balancement de gauche à droite ; pour un tour complet, remplace par : angle * 57.3
      const rotateY = Math.sin(angle) * 55;

      el.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%) scale(${scale})`;
      inner.style.transform = `perspective(120px) rotateY(${rotateY}deg)`;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    root.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      root.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={wrap}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[110] h-7 w-7 text-white opacity-0 mix-blend-difference transition-opacity duration-200"
    >
      <div ref={logo} className="h-full w-full">
        <svg viewBox="0 0 200 200" className="h-full w-full" fill="currentColor">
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