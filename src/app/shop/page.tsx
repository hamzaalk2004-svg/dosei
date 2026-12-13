import Reveal from "@/components/Reveal";
import MiniLogo from "@/components/MiniLogo";

type Product = {
  id: number;
  name: string;
  permalink: string;
  images: { src: string; alt: string }[];
  prices: {
    price: string;
    regular_price: string;
    currency_minor_unit: number;
    currency_code: string;
    currency_suffix: string;
  };
  is_in_stock: boolean;
};

async function getProducts(): Promise<Product[]> {
  try {
    const res = await fetch(
      "https://www.dosei.ma/wp-json/wc/store/v1/products?per_page=24",
      { next: { revalidate: 300 } }
    );
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

function money(value: string, p: Product["prices"]) {
  const n = Number(value) / 10 ** p.currency_minor_unit;
  return `${n} ${p.currency_suffix?.trim() || p.currency_code}`;
}

function clean(s: string) {
  return s.replace(/&amp;/g, "&").replace(/&#8217;/g, "’").replace(/&#038;/g, "&");
}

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
        <div className="mb-10 flex items-end justify-between">
        <h2 className="font-slogan text-silver w-fit text-[clamp(2rem,7vw,4.5rem)] font-black uppercase leading-none">
  Shop
</h2>
        <span className="font-anton text-sm uppercase text-neutral-500">{products.length} pieces</span>
        </div>

        {products.length === 0 && (
          <p className="text-neutral-500">Les produits ne se chargent pas pour le moment.</p>
        )}

        <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p, i) => {
            const onSale = p.prices.regular_price !== p.prices.price;
            const [first, second] = p.images;
            return (
              <Reveal key={p.id} delay={(i % 4) * 90}>
                <a href={p.permalink} className="group block">
                  <div className="relative aspect-[3/4] overflow-hidden bg-neutral-900">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={first?.src}
                      alt={clean(first?.alt || p.name)}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover grayscale transition duration-500 group-hover:scale-105 group-hover:grayscale-0"
                    />
                    {second && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={second.src}
                        alt=""
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
                      />
                    )}
                    {onSale && (
                      <span className="font-anton absolute left-2 top-2 bg-white px-2 py-0.5 text-xs uppercase text-black">
                        Sale
                      </span>
                    )}
                    {!p.is_in_stock && (
                      <span className="font-anton absolute inset-x-0 bottom-0 bg-black/70 py-2 text-center text-sm uppercase text-neutral-400">
                        Épuisé
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex items-baseline justify-between gap-3">
                    <b className="font-anton text-base uppercase tracking-wide md:text-lg">
                      {clean(p.name)}
                    </b>
                    <span className="shrink-0 text-sm">
                      {onSale && (
                        <s className="mr-2 text-neutral-600">
                          {money(p.prices.regular_price, p.prices)}
                        </s>
                      )}
                      {money(p.prices.price, p.prices)}
                    </span>
                  </div>
                </a>
              </Reveal>
            );
          })}
        </div>
      </section>
    </main>
  );
}