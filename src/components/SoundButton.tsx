"use client";

import { useSound } from "@/lib/sound";

export default function SoundButton() {
  const { playing, available, toggle } = useSound();
  if (!available) return null; // pas de fichier son : le bouton disparaît

  return (
    <button
      onClick={toggle}
      aria-pressed={playing}
      aria-label={playing ? "Couper le son" : "Activer le son"}
      className="fixed right-16 top-[calc(env(safe-area-inset-top,0px)+8px)] z-50 flex h-11 w-11 items-center justify-center rounded-full border border-neutral-700 bg-black/40 backdrop-blur transition hover:border-white md:right-[4.5rem] md:h-12 md:w-12"
    >
      <span className="flex h-4 items-end gap-[3px]" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={`block h-full w-[3px] bg-white ${
              playing ? "eq-bar" : "origin-bottom scale-y-[.3] opacity-60"
            }`}
          />
        ))}
      </span>
    </button>
  );
}