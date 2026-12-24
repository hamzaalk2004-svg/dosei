"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { clean, type Product } from "@/lib/woo";

const HIDE = ["uncategorized"];

const SORTS = [
  { value: "default", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "stock", label: "In stock first" },
];

// Recherche sans tenir compte des accents ni des majuscules
const norm = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default function ProductGrid({ products }: { products: Product[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [query, setQuery] = useState("");

  const wanted = params.get("type") ?? "all";
  const sortParam = params.get("sort") ?? "default";
  const sort = SORTS.some((s) => s.value === sortParam) ? sortParam : "default";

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

  const current = wanted !== "all" && types.some((t) => t.slug === wanted) ? wanted : "all";

  const update = (patch: Record<string, string>) => {
    const sp = new URLSearchParams(params.toString());
    Object.entries(patch).forEach(([k, v]) => {
      if (v === "all" || v === "default" || v === "") sp.delete(k);
      else sp.set(k, v);
    });
    const qs = sp.toString();
    router.replace(`${pathname}${qs ? `?${qs}` : ""}#products`, { scroll: false });
  };

  const shown = useMemo(() => {
    const q = norm(query.trim());
    let list = products.filter(
      (p) => current === "all" || p.categories.some((c) => c.slug === current)
    );
    if (q) {
      list = list.filter((p) =>
        norm(`${clean(p.name)} ${p.categories.map((c) => clean(c.name)).join(" ")}`).includes(q)
      );
    }
    const price = (p: Product) => Number(p.prices.price);
    if (sort === "price-asc") list = [...list].sort((a, b) => price(a) - price(b));
    else if (sort === "price-desc") list = [...list].sort((a, b) => price(b) - price(a));
    else if (sort === "stock")
      list = [...list].sort((a, b) => Number(b.is_in_stock) - Number(a.is_in_stock));
    return list;
  }, [products, current, query, sort]);

  const chip = (active: boolean) =>
    `font-slogan shrink-0 border px-4 py-3 text-xs font-bold uppercase tracking-[0.15em] transition ${
      active
        ? "border-white bg-white text-black"
        : "border-neutral-700 text-neutral-400 hover:border-white hover:text-white"
    }`;

  return (
    <div>
      <div className="mb-4 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button
          onClick={() => update({ type: "all" })}
          aria-pressed={current === "all"}
          className={chip(current === "all")}
        >
          All <span className="ml-1 opacity-60">{products.length}</span>
        </button>
        {types.map((t) => (
          <button
            key={t.slug}
            onClick={() => update({ type: t.slug })}
            aria-pressed={current === t.slug}
            className={chip(current === t.slug)}
          >
            {t.name} <span className="ml-1 opacity-60">{t.count}</span>
          </button>
        ))}
      </div>

      <div className="mb-4 flex items-center gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search"
          aria-label="Search products"
          className="min-w-0 flex-1 border-b border-neutral-700 bg-transparent py-3 text-base text-white md:text-sm outline-none transition placeholder:text-neutral-600 focus:border-white"
        />
        <select
          value={sort}
          onChange={(e) => update({ sort: e.target.value })}
          aria-label="Sort products"
          className="font-slogan shrink-0 border border-neutral-700 bg-transparent max-w-[48%] px-3 py-3 text-base font-bold md:text-xs uppercase tracking-[0.1em] text-neutral-300 outline-none transition hover:border-white focus:border-white"
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value} className="bg-black">
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <p className="font-anton mb-8 text-sm uppercase text-neutral-500">{shown.length} pieces</p>

      <div
        key={`${current}-${sort}`}
        className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 lg:grid-cols-4"
      >
        {shown.map((p, i) => (
          <ProductCard key={p.id} p={p} index={i} />
        ))}
      </div>

      {shown.length === 0 && (
        <p className="text-neutral-500">No pieces match your search.</p>
      )}
    </div>
  );
}