"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import Link from "next/link";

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

export default function MiniLogo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hoverRef = useRef(false);
  
  useEffect(() => {
    const canvas = canvasRef.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(64, 64, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
    camera.position.z = 5;

    // Reflets : panneaux lumineux dans une pièce sombre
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
      color: 0xdedede,
      metalness: 1,
      roughness: 0.2,
      envMap: envRT.texture,
      envMapIntensity: 1.4,
    });
    const logo = new THREE.Mesh(geo, mat);
    logo.scale.setScalar(0.95);
    scene.add(logo);

    let last = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!reduce) logo.rotation.y += dt * (hoverRef.current ? 3.2 : 0.9);      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      geo.dispose();
      mat.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <Link
      href="/shop"
      aria-label="DOSEI – retour à l'accueil"
      onPointerEnter={() => (hoverRef.current = true)}
      onPointerLeave={() => (hoverRef.current = false)}
      className="fixed left-3 top-[calc(env(safe-area-inset-top,0px)+8px)] z-50 block cursor-pointer transition-transform duration-200 hover:scale-110 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      <canvas ref={canvasRef} aria-hidden="true" className="block h-11 w-11 md:h-12 md:w-12" />
    </Link>
  );
}