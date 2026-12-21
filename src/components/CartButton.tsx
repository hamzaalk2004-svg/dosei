"use client";

import { useCart } from "@/lib/cart";

export default function CartButton() {
  const { count, open } = useCart();

  return (
    <button
      onClick={open}
      aria-label={`Panier, ${count} article${count > 1 ? "s" : ""}`}
      className="fixed right-3 top-[calc(env(safe-area-inset-top,0px)+8px)] z-50 flex h-11 w-11 items-center justify-center rounded-full border border-neutral-700 bg-black/40 backdrop-blur transition hover:border-white md:h-12 md:w-12"
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="white"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M6 7h12l1 13H5L6 7Z" />
        <path d="M9 7a3 3 0 0 1 6 0" />
      </svg>
      {count > 0 && (
        <span className="font-slogan absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[11px] font-black text-black">
          {count}
        </span>
      )}
    </button>
  );
}