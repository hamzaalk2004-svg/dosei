import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BuyBox from "@/components/BuyBox";
import Gallery from "@/components/Gallery";
import ProductCard from "@/components/ProductCard";
import { clean, getProduct, getProducts, money, paragraphs } from "@/lib/woo";
import SiteChrome from "@/components/SiteChrome";

type Props = { params: Promise<{ slug: string }> };
// Fabrique toutes les pages produit au déploiement, avec la même liste que la boutique
export async function generateStaticParams() {
  const all = await getProducts(100);
  return all.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) return { title: "DOSEI" };
  return {
    title: `${clean(p.name)} – DOSEI`,
    description: clean(p.short_description).slice(0, 160),
    openGraph: { images: p.images[0]?.src ? [p.images[0].src] : [] },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const [p, all] = await Promise.all([getProduct(slug), getProducts(100)]);
    if (!p) notFound();

  const related = all.filter((x) => x.id !== p.id).slice(0, 4);
  const images = p.images.slice(0, 12);
  const onSale = p.prices.regular_price !== p.prices.price;

  const sizeAttr =
    p.attributes.find((a) => a.has_variations && /size|taille/i.test(a.name)) ??
    p.attributes.find((a) => a.has_variations);
// On ne garde que les tailles qui existent vraiment (ex. le polo : S à XL)
const existing = new Set(
  (p.variations ?? []).flatMap((v) => v.attributes.map((a) => a.value.toLowerCase()))
);
const allSizes = sizeAttr?.terms ?? [];
const sold = allSizes.filter((t) => existing.has(t.slug.toLowerCase()));
const sizes = (sold.length > 0 ? sold : allSizes).map((t) => t.name);
  const text = paragraphs(p.description || p.short_description);

  return (
    <main className="min-h-svh overflow-x-clip bg-[#0a0a0a] text-white">
      <SiteChrome />

      <div className="px-[6vw] pb-24 pt-24">
        <Link
          href="/shop"
          className="font-slogan text-xs uppercase tracking-[0.2em] text-neutral-500 transition hover:text-white"
        >
          ‹ Shop
        </Link>

        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,30rem)_minmax(0,1fr)] lg:gap-16">         
        <Gallery images={images} />
           <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          {p.categories[0] && (
  <Link
    href={`/shop?type=${p.categories[0].slug}#products`}
    className="font-slogan mb-3 inline-block text-xs uppercase tracking-[0.2em] text-neutral-500 transition hover:text-white"
  >
    {clean(p.categories[0].name)}
  </Link>
)}

            <h1 className="font-slogan text-silver w-fit text-[clamp(2rem,5vw,4rem)] font-black uppercase leading-[0.95] tracking-[-0.01em]">
              {clean(p.name)}
            </h1>

            <p className="font-slogan mt-5 text-xl font-bold">
              {onSale && (
                <s className="mr-3 text-neutral-600">{money(p.prices.regular_price, p.prices)}</s>
              )}
              {money(p.prices.price, p.prices)}
            </p>

            <BuyBox
  sizes={sizes}
  inStock={p.is_in_stock}
  href={p.permalink}
  priceLabel={money(p.prices.price, p.prices)}
  item={{
    id: p.id,
    slug: p.slug,
    name: clean(p.name),
    image: p.images[0]?.thumbnail ?? p.images[0]?.src ?? "",
        price: Number(p.prices.price) / 10 ** p.prices.currency_minor_unit,
    currency: p.prices.currency_suffix?.trim() || p.prices.currency_code,
  }}
/>
            {text.length > 0 && (
              <div className="mt-10 space-y-3 border-t border-neutral-800 pt-6 text-sm leading-relaxed text-neutral-400">
                {text.map((t, i) => (
                  <p key={i}>{t}</p>
                ))}
              </div>
            )}
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-24">
            <h2 className="font-slogan text-silver mb-8 w-fit text-[clamp(1.6rem,5vw,3rem)] font-black uppercase leading-none">
            More pieces
            </h2>
            <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-4">
              {related.map((r, i) => (
                <ProductCard key={r.id} p={r} index={i} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}