import MiniLogo from "@/components/MiniLogo";
import { Suspense } from "react";
import ProductGrid from "@/components/ProductGrid";
import { getProducts } from "@/lib/woo";

export default async function Shop() {
  const products = await getProducts();

  return (
    <main className="bg-[#0a0a0a] text-white">
      <MiniLogo />

      {/* ===== SLOGAN ===== */}
      <section className="flex min-h-svh flex-col justify-between px-[6vw] pb-8 pt-24 [--u:min(1vw,0.66svh)]">
        <h1 className="flex flex-1 flex-col justify-between uppercase">
          {(
            [
              ["they", 26],
              ["can cut", 15],
              ["all the", 15],
              ["flowers", 15],
              ["but they", 13],
              ["can’t stop", 10.5],
              ["spring", 17.5],
            ] as [string, number][]
          ).map(([text, size], i) => (
            <span
              key={text}
              className="rise font-slogan text-silver block w-fit font-black leading-[0.9] tracking-[-0.02em]"
              style={{ fontSize: `calc(var(--u) * ${size})`, animationDelay: `${i * 0.12}s` }}
            >
              {text}
            </span>
          ))}
        </h1>

        <a
          href="#products"
          aria-label="Voir les produits"
          className="rise mt-8 flex flex-col items-center gap-3 self-center"
          style={{ animationDelay: "1.2s" }}
        >
          <span className="font-slogan text-xs tracking-[0.2em] text-neutral-500">scroll</span>
          <span className="scroll-line block h-10 w-px bg-neutral-400" />
        </a>
      </section>

      {/* ===== BANDEAU ===== */}
      <div className="overflow-hidden border-y border-neutral-800 py-4">
        <div className="marquee-track font-anton flex w-max gap-12 whitespace-nowrap text-3xl uppercase text-neutral-600">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i}>
              dosei <span className="text-neutral-800">/</span> generating electricity from asphalt
            </span>
          ))}
        </div>
      </div>

      {/* ===== PRODUITS ===== */}
<section id="products" className="px-[6vw] pb-32 pt-[10vh]">
  <h2 className="font-slogan text-silver mb-8 w-fit text-[clamp(2rem,7vw,4.5rem)] font-black uppercase leading-none">
    Shop
  </h2>

  {products.length === 0 ? (
    <p className="text-neutral-500">Les produits ne se chargent pas pour le moment.</p>
  ) : (
    <Suspense fallback={null}>
      <ProductGrid products={products} />
    </Suspense>
  )}
</section>
    </main>
  );
}