import Link from "next/link";
import Reveal from "@/components/Reveal";
import { clean, money, type Product } from "@/lib/woo";

export default function ProductCard({ p, index = 0 }: { p: Product; index?: number }) {
  const onSale = p.prices.regular_price !== p.prices.price;
  const [first, second] = p.images;

  return (
    <Reveal delay={(index % 4) * 90}>
      <Link href={`/product/${p.slug}`} className="group block">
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
              <s className="mr-2 text-neutral-600">{money(p.prices.regular_price, p.prices)}</s>
            )}
            {money(p.prices.price, p.prices)}
          </span>
        </div>
      </Link>
    </Reveal>
  );
}