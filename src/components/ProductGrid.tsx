"use client";

import { useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { clean, type Product } from "@/lib/woo";

// Catégories qu'on ne veut jamais afficher comme bouton
const HIDE = ["uncategorized"];

export default function ProductGrid({ products }: { products: Product[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const wanted = params.get("type") ?? "all";

  // Les types sont déduits des produits eux-mêmes, les plus fournis en premier
  const types = useMemo(() => {
    const map = new Map<string, { slug: string; name: string; count: number }>();
    products.forEach((p) =>
      p.categories.forEach((c) => {
        if (HIDE.includes(c.slug)) return;
        const entry = map.get(c.slug);
        if (entry) entry.count++;
        else map.set(c.slug, { slug: c.slug, name: clean(c.name), count: 1 });
      })
    );
    return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [products]);

  // Si l'adresse contient un type qui n'existe pas, on revient à « Tous »
  const current = wanted !== "all" && types.some((t) => t.slug === wanted) ? wanted : "all";

  const shown =
    current === "all"
      ? products
      : products.filter((p) => p.categories.some((c) => c.slug === current));

  const pick = (slug: string) => {
    const url = slug === "all" ? pathname : `${pathname}?type=${encodeURIComponent(slug)}`;
    router.replace(`${url}#products`, { scroll: false });
  };

  const chip = (active: boolean) =>
    `font-slogan shrink-0 border px-4 py-2 text-xs font-bold uppercase tracking-[0.15em] transition ${
      active
        ? "border-white bg-white text-black"
        : "border-neutral-700 text-neutral-400 hover:border-white hover:text-white"
    }`;

  return (
    <div>
      <div className="mb-3 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button onClick={() => pick("all")} aria-pressed={current === "all"} className={chip(current === "all")}>
          Tous <span className="ml-1 opacity-60">{products.length}</span>
        </button>
        {types.map((t) => (
          <button
            key={t.slug}
            onClick={() => pick(t.slug)}
            aria-pressed={current === t.slug}
            className={chip(current === t.slug)}
          >
            {t.name} <span className="ml-1 opacity-60">{t.count}</span>
          </button>
        ))}
      </div>

      <p className="font-anton mb-8 text-sm uppercase text-neutral-500">{shown.length} pieces</p>

      {/* key = la grille se recrée à chaque changement, donc les produits réapparaissent en cascade */}
      <div
        key={current}
        className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 lg:grid-cols-4"
      >
        {shown.map((p, i) => (
          <ProductCard key={p.id} p={p} index={i} />
        ))}
      </div>

      {shown.length === 0 && (
        <p className="text-neutral-500">Aucune pièce dans cette catégorie pour le moment.</p>
      )}
    </div>
  );
}