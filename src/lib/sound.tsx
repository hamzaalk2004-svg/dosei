"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

type Ctx = {
  playing: boolean;
  available: boolean;
  start: () => void;
  toggle: () => void;
};

const SoundContext = createContext<Ctx | null>(null);

const FILE = "/roch-man-intro.mp3";
const BACKGROUND_VOLUME = 0.3;

// Impact grave de secours si le MP3 n'existe pas
function synthHit() {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ac = new Ctx();
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(140, ac.currentTime);
    o.frequency.exponentialRampToValueAtTime(34, ac.currentTime + 0.7);
    g.gain.setValueAtTime(0.9, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.9);
    o.connect(g);
    g.connect(ac.destination);
    o.start();
    o.stop(ac.currentTime + 0.95);
  } catch {
    /* pas de son */
  }
}

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const timer = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [available, setAvailable] = useState(true);

  const getAudio = useCallback(() => {
    if (!audio.current) {
      const a = new Audio(FILE);
      a.loop = true;
      a.addEventListener("error", () => setAvailable(false));
      audio.current = a;
    }
    return audio.current;
  }, []);

  const fadeTo = useCallback((target: number, ms: number) => {
    const a = audio.current;
    if (!a) return;
    window.clearInterval(timer.current);
    const from = a.volume;
    let step = 0;
    timer.current = window.setInterval(() => {
      step++;
      a.volume = Math.min(1, Math.max(0, from + (target - from) * (step / 20)));
      if (step >= 20) window.clearInterval(timer.current);
    }, ms / 20);
  }, []);

  // Appelé par le clic d'entrée : plein volume, puis on baisse pour la boutique
  const start = useCallback(() => {
    const a = getAudio();
    a.volume = 0.9;
    a.play()
      .then(() => {
        setPlaying(true);
        window.setTimeout(() => fadeTo(BACKGROUND_VOLUME, 3000), 4000);
      })
      .catch(() => {
        setAvailable(false);
        synthHit();
      });
  }, [fadeTo, getAudio]);

  const toggle = useCallback(() => {
    const a = getAudio();
    if (a.paused) {
      window.clearInterval(timer.current);
      a.volume = BACKGROUND_VOLUME;
      a.play()
        .then(() => setPlaying(true))
        .catch(() => setAvailable(false));
    } else {
      a.pause();
      setPlaying(false);
    }
  }, [getAudio]);

  useEffect(() => {
    return () => {
      window.clearInterval(timer.current);
      audio.current?.pause();
    };
  }, []);

  return (
    <SoundContext.Provider value={{ playing, available, start, toggle }}>
      {children}
    </SoundContext.Provider>
  );
}

export function useSound() {
  const ctx = useContext(SoundContext);
  if (!ctx) throw new Error("useSound doit être utilisé dans <SoundProvider>");
  return ctx;
}