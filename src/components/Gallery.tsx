"use client";

import { useRef, useState } from "react";

type Img = { src: string; thumbnail?: string; srcset?: string; alt: string };

function Slide({ img, eager }: { img: Img; eager: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);

  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--x", `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty("--y", `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  const enter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") setOn(true);
  };

  return (
    <div
      ref={ref}
      data-own-cursor
      onPointerEnter={enter}
      onPointerMove={move}
      onPointerLeave={() => setOn(false)}
      data-on={on}
      className="relative aspect-[3/4] w-full shrink-0 snap-center overflow-hidden [--x:50%] [--y:50%] data-[on=true]:cursor-none"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={img.thumbnail ?? img.src}
        srcSet={img.srcset || undefined}
sizes="(min-width: 1024px) 45rem, 100vw"
        alt={img.alt}
        loading={eager ? "eager" : "lazy"}
        referrerPolicy="no-referrer"
        draggable={false}
        data-on={on}
        className="h-full w-full select-none object-cover transition-transform duration-300 ease-out [transform-origin:var(--x)_var(--y)] data-[on=true]:scale-[1.5] motion-reduce:transition-none"
      />

      {/* Lumière argentée qui suit le curseur */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 mix-blend-soft-light transition-opacity duration-300"
        style={{
          opacity: on ? 1 : 0,
          background:
            "radial-gradient(circle 260px at var(--x) var(--y), rgba(255,255,255,0.95), rgba(190,190,190,0.35) 45%, transparent 75%)",
        }}
      />

      {/* Anneau à la place du curseur */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-[var(--x)] top-[var(--y)] h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white mix-blend-difference transition-[opacity,scale] duration-300 motion-reduce:transition-none"
        style={{ opacity: on ? 1 : 0, scale: on ? 1 : 0.4 }}
      />
    </div>
  );
}

export default function Gallery({ images }: { images: Img[] }) {
  const [active, setActive] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);

  const go = (n: number) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollTo({ left: n * el.clientWidth, behavior: "smooth" });
    setActive(n);
  };

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    const n = Math.round(el.scrollLeft / el.clientWidth);
    if (n !== active) setActive(n);
  };

  if (images.length === 0) return <div className="aspect-[3/4] w-full bg-neutral-900" />;

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div className="w-full min-w-0">
      <div className="relative">
        <div
          ref={scroller}
          onScroll={onScroll}
          className="flex w-full snap-x snap-mandatory overflow-x-auto bg-neutral-900 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {images.map((img, i) => (
            <Slide key={`${i}-${img.src}`} img={img} eager={i === 0} />
          ))}
        </div>
        <span className="font-slogan pointer-events-none absolute bottom-3 right-3 bg-black/60 px-2 py-1 text-xs tracking-widest">
          {pad(active + 1)} / {pad(images.length)}
        </span>
      </div>

      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {images.map((img, i) => (
            <button
              key={`${i}-${img.src}`}
              onClick={() => go(i)}
              aria-label={`Photo ${i + 1}`}
              className={`h-20 w-16 shrink-0 overflow-hidden border transition ${
                i === active ? "border-white" : "border-neutral-800 opacity-50 hover:opacity-100"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.src}
                alt=""
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}