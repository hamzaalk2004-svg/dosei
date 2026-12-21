"use client";

import { useRef, useState } from "react";
import { useCart } from "@/lib/cart";

type Item = {
  id: number;
  slug: string;
  name: string;
  image: string;
  price: number;
  currency: string;
};

export default function BuyBox({
  sizes,
  inStock,
  href,
  priceLabel,
  item,
}: {
  sizes: string[];
  inStock: boolean;
  href: string;
  priceLabel: string;
  item: Item;
}) {
  const cart = useCart();
  const [size, setSize] = useState<string | null>(null);
  const [nudge, setNudge] = useState(false);
  const sizesRef = useRef<HTMLDivElement>(null);
  const needSize = sizes.length > 0 && !size;

  const add = () => {
    if (needSize) {
      sizesRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      setNudge(true);
      setTimeout(() => setNudge(false), 700);
      return;
    }
    cart.add({
      productId: item.id,
      slug: item.slug,
      name: item.name,
      image: item.image,
      price: item.price,
      currency: item.currency,
      size,
    });
  };

  const label = !inStock ? "Épuisé" : needSize ? "Choisis une taille" : "Ajouter au panier";

  const btn = `font-slogan px-6 py-4 text-center text-sm font-black uppercase tracking-[0.15em] transition ${
    !inStock
      ? "cursor-not-allowed border border-neutral-800 text-neutral-500"
      : needSize
        ? "bg-neutral-800 text-neutral-400"
        : "bg-white text-black hover:bg-neutral-300"
  }`;

  return (
    <div className="mt-8">
      {sizes.length > 0 && (
        <div ref={sizesRef} className={`transition ${nudge ? "ring-1 ring-white ring-offset-8 ring-offset-[#0a0a0a]" : ""}`}>
          <p className="font-slogan mb-3 text-xs uppercase tracking-[0.2em] text-neutral-500">
            Taille{size ? ` — ${size}` : ""}
          </p>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => (
              <button
                key={s}
                onClick={() => setSize(s)}
                aria-pressed={size === s}
                className={`font-slogan min-w-12 border px-3 py-2 text-sm font-bold uppercase transition ${
                  size === s
                    ? "border-white bg-white text-black"
                    : "border-neutral-700 text-neutral-300 hover:border-white"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Bouton principal (ordinateur) */}
      <button
        onClick={add}
        disabled={!inStock}
        className={`${btn} mt-6 hidden w-full lg:block`}
      >
        {label}
      </button>

      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="font-slogan mt-4 inline-block text-xs uppercase tracking-[0.15em] text-neutral-600 transition hover:text-white"
      >
        Voir sur dosei.ma ↗
      </a>

      {/* Barre collée en bas (téléphone) */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t border-neutral-800 bg-[#0a0a0a]/95 px-[6vw] pb-[calc(env(safe-area-inset-bottom,0px)+12px)] pt-3 backdrop-blur lg:hidden">
        <span className="font-slogan shrink-0 text-sm font-bold">{priceLabel}</span>
        <button onClick={add} disabled={!inStock} className={`${btn} flex-1 py-3`}>
          {label}
        </button>
      </div>
    </div>
  );
}