"use client";

import { useEffect, useRef, useState } from "react";

export default function HScroll({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = ref.current!;

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const atStart = el.scrollLeft <= 0 && e.deltaY < 0;
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1 && e.deltaY > 0;
      if (atStart || atEnd) return;
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    };
    const onScroll = () =>
      setProgress(el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth));

    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div>
      <div
        ref={ref}
        className="flex gap-4 overflow-x-auto px-[6vw] pb-6 pt-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
      <div className="mx-[6vw] h-px bg-neutral-800">
        <div className="h-px bg-white" style={{ width: `${progress * 100}%` }} />
      </div>
    </div>
  );
}