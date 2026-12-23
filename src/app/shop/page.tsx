import Link from "next/link";
import { Suspense } from "react";
import ProductGrid from "@/components/ProductGrid";
import SiteChrome from "@/components/SiteChrome";
import { CAPSULES } from "@/lib/capsules";
import { getProducts } from "@/lib/woo";

export default async function Shop() {
  const products = await getProducts(100);

  const capsules = Object.entries(CAPSULES)
    .map(([slug, c]) => {
      const inCapsule = products.filter((p) => p.categories.some((x) => x.slug === slug));
      return { slug, ...c, count: inCapsule.length, image: inCapsule[0]?.images[0]?.src };
    })
    .filter((c) => c.count > 0);

  return (
    <main className="bg-[#0a0a0a] text-white">
      <SiteChrome />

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

      {/* ===== CAPSULES ===== */}
      {capsules.length > 0 && (
        <section className="px-[6vw] pt-[10vh]">
          <h2 className="font-slogan text-silver mb-8 w-fit text-[clamp(2rem,7vw,4.5rem)] font-black uppercase leading-none">
            Capsules
          </h2>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            {capsules.map((c) => (
              <Link
                key={c.slug}
                href={`/capsule/${c.slug}`}
                className="group relative block aspect-[4/5] overflow-hidden border border-neutral-800 bg-neutral-900"
              >
                {c.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={c.image}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover opacity-60 grayscale transition duration-500 group-hover:scale-105 group-hover:opacity-90 group-hover:grayscale-0"
                  />
                )}
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to top, #000, rgba(0,0,0,0.2) 50%, transparent)",
                  }}
                />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="font-slogan text-silver w-fit text-3xl font-black uppercase leading-none">
                    {c.title}
                  </p>
                  <p className="font-slogan mt-2 text-xs uppercase tracking-[0.2em] text-neutral-400">
                    {c.count} pieces
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ===== PRODUITS ===== */}
      <section id="products" className="px-[6vw] pb-32 pt-[10vh]">
        <h2 className="font-slogan text-silver mb-8 w-fit text-[clamp(2rem,7vw,4.5rem)] font-black uppercase leading-none">
        <div className="mb-8 flex items-end justify-between gap-4">
  <h2 className="font-slogan text-silver w-fit text-[clamp(2rem,7vw,4.5rem)] font-black uppercase leading-none">
    Shop
  </h2>
  <Link
    href="/lookbook"
    className="font-slogan shrink-0 text-xs uppercase tracking-[0.2em] text-neutral-400 transition hover:text-white"
  >
    Lookbook ›
  </Link>
</div>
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