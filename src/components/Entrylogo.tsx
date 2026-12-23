"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import * as THREE from "three";
import { useSound } from "@/lib/sound";

// Mêmes coordonnées que public/logo.svg (viewBox 200x200)
const PARTS: [number, number][][] = [
  [[33, 33], [80, 33], [80, 41], [41, 41], [41, 80], [33, 80]],
  [[167, 33], [120, 33], [120, 41], [159, 41], [159, 80], [167, 80]],
  [[33, 167], [80, 167], [80, 159], [41, 159], [41, 120], [33, 120]],
  [[167, 167], [120, 167], [120, 159], [159, 159], [159, 120], [167, 120]],
  [[63, 70], [89, 70], [76, 93]],
  [[111, 70], [137, 70], [124, 93]],
  [[87, 113], [113, 113], [100, 138]],
];

const S = 0.02;

function toShape(pts: [number, number][]) {
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => {
    const px = (x - 100) * S;
    const py = -(y - 100) * S;
    if (i === 0) s.moveTo(px, py);
    else s.lineTo(px, py);
  });
  return s;
}

// Sur iPhone, le gyroscope demande une autorisation
type MotionEventCtor = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<"granted" | "denied">;
};

export default function EntryLogo() {
  const router = useRouter();
  const { start } = useSound();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const enableMotion = useRef<() => void>(() => {});
  const [askMotion, setAskMotion] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const btn = btnRef.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timers: number[] = [];

    router.prefetch("/shop");

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
    camera.position.z = 5;

    // Reflets : quelques panneaux lumineux dans une pièce sombre
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x151515);
    const panels: [number, number, number, number, number][] = [
      [0, 4, 0, 6, 0.5],
      [5, 0, 2, 0.5, 5],
      [-5, 1, -2, 0.5, 5],
      [0, -3, 5, 6, 0.5],
    ];
    panels.forEach(([x, y, z, w, h]) => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, 1),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      m.position.set(x, y, z);
      envScene.add(m);
    });
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(envScene);

    const geo = new THREE.ExtrudeGeometry(PARTS.map(toShape), {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.03,
      bevelSegments: 3,
    });
    geo.center();
    const mat = new THREE.MeshStandardMaterial({
      color: 0x0b0b0b,
      metalness: 1,
      roughness: 0.16,
      envMap: envRT.texture,
      envMapIntensity: 1.5,
    });
    const logo = new THREE.Mesh(geo, mat); // tourne sur lui-même
    const group = new THREE.Group(); // reçoit l'inclinaison (souris ou gyroscope)
    group.add(logo);
    scene.add(group);

    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const visH = 2 * 5 * Math.tan(THREE.MathUtils.degToRad(17.5));
      const fit = Math.min(1, (camera.aspect * visH * 0.42) / 2.8, (0.42 * visH) / 2.8);
      group.scale.setScalar(Math.max(fit, 0.2));
    };
    window.addEventListener("resize", resize);
    resize();

    let py = 0;
    let hover = false;
    let entering = false;
    let enterT = 0;

    const onMove = (e: PointerEvent) => {
      py = e.clientY / window.innerHeight - 0.5;
    };
    const onEnter = () => (hover = true);
    const onLeave = () => (hover = false);
    window.addEventListener("pointermove", onMove);
    btn.addEventListener("pointerenter", onEnter);
    btn.addEventListener("pointerleave", onLeave);

    // ===== Gyroscope =====
    let gyro = false;
    let gx = 0;
    let gz = 0;
    let baseBeta: number | null = null;
    let baseGamma: number | null = null;
    const clamp = (v: number) => Math.max(-1, Math.min(1, v));

    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.beta == null || e.gamma == null) return;
      if (baseBeta === null || baseGamma === null) {
        baseBeta = e.beta;
        baseGamma = e.gamma;
      }
      // La position « neutre » suit doucement la façon dont tu tiens ton téléphone
      baseBeta += (e.beta - baseBeta) * 0.01;
      baseGamma += (e.gamma - baseGamma) * 0.01;
      gyro = true;
      gx = clamp((e.beta - baseBeta) / 30) * 0.7;
      gz = clamp((e.gamma - baseGamma) / 30) * -0.5;
    };
    const listen = () => window.addEventListener("deviceorientation", onOrient);

    const Motion = window.DeviceOrientationEvent as MotionEventCtor | undefined;
    if (Motion && typeof Motion.requestPermission === "function") {
      // iPhone : il faut un geste de l'utilisateur
      setAskMotion(true);
      enableMotion.current = async () => {
        try {
          const res = await Motion.requestPermission!();
          if (res === "granted") {
            listen();
            setAskMotion(false);
          }
        } catch {
          /* refusé : le logo suit juste le doigt */
        }
      };
    } else if (Motion) {
      listen(); // Android et autres : automatique
    }

    const enter = () => {
      if (entering) return;
      entering = true;
      enterT = performance.now();
      if (hintRef.current) hintRef.current.style.opacity = "0";
      start();
      timers.push(
        window.setTimeout(() => {
          if (flashRef.current) flashRef.current.style.opacity = "1";
          timers.push(window.setTimeout(() => router.push("/shop"), 160));
        }, reduce ? 50 : 950)
      );
    };
    btn.addEventListener("click", enter);

    let last = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const k = Math.min(dt * 4, 1);

      if (!reduce) logo.rotation.y += dt * 0.7;

      const tx = gyro ? gx : py * 0.5;
      group.rotation.x += (tx - group.rotation.x) * k;
      group.rotation.z += ((gyro ? gz : 0) - group.rotation.z) * k;

      const target = hover ? 1.08 : 1;
      logo.scale.setScalar(logo.scale.x + (target - logo.scale.x) * Math.min(dt * 8, 1));

      if (entering && !reduce) {
        const t = Math.min((now - enterT) / 950, 1);
        camera.position.z = 5 - 4.75 * t * t * t;
        logo.rotation.y += dt * 8 * t;
      }
      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("deviceorientation", onOrient);
      btn.removeEventListener("pointerenter", onEnter);
      btn.removeEventListener("pointerleave", onLeave);
      btn.removeEventListener("click", enter);
      geo.dispose();
      mat.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [router, start]);

  return (
    <main className="fixed inset-0 bg-white">
      <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />
      <button
        ref={btnRef}
        aria-label="Entrer dans la boutique DOSEI"
        className="absolute left-1/2 top-1/2 aspect-square w-[min(36vmin,240px)] -translate-x-1/2 -translate-y-1/2 cursor-pointer opacity-0 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
      />

      {askMotion && (
        <button
          onClick={() => enableMotion.current()}
          className="font-slogan absolute inset-x-0 bottom-[calc(env(safe-area-inset-bottom,0px)+12vh)] mx-auto w-fit border border-neutral-400 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-600 transition active:bg-black active:text-white"
        >
          enable motion
        </button>
      )}

      <div
        ref={hintRef}
        className="pointer-events-none absolute inset-x-0 bottom-[calc(env(safe-area-inset-bottom,0px)+7vh)] text-center text-xs tracking-[0.12em] text-neutral-500 transition-opacity duration-300"
      >
        touch the button
      </div>
      <div
        ref={flashRef}
        className="pointer-events-none absolute inset-0 bg-[#0a0a0a] opacity-0 transition-opacity duration-150"
      />
    </main>
  );
}