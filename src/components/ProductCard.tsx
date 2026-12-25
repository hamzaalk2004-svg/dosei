import Link from "next/link";
import Reveal from "@/components/Reveal";
import { clean, money, type Product } from "@/lib/woo";

// Taille réelle de la carte selon l'écran : le navigateur choisit la bonne photo
const SIZES = "(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw";

export default function ProductCard({ p, index = 0 }: { p: Product; index?: number }) {
  const onSale = p.prices.regular_price !== p.prices.price;
  const [first, second] = p.images;

  return (
    <Reveal delay={(index % 4) * 90} className="min-w-0">
      <Link href={`/product/${p.slug}`} className="group block min-w-0">
        <div className="relative aspect-[3/4] overflow-hidden bg-neutral-900">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={first?.src}
            srcSet={first?.srcset || undefined}
            sizes={SIZES}
            alt={clean(first?.alt || p.name)}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover grayscale transition duration-500 [@media(hover:none)]:grayscale-0 group-hover:scale-105 group-hover:grayscale-0"
          />
          {second && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={second.src}
              srcSet={second.srcset || undefined}
              sizes={SIZES}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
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
              Sold out
            </span>
          )}
        </div>

        <div className="mt-3 flex min-w-0 flex-col gap-1 md:flex-row md:items-baseline md:justify-between md:gap-3">
          <b className="font-anton min-w-0 break-words text-sm uppercase leading-tight tracking-wide md:text-lg">
            {clean(p.name)}
          </b>
          <span className="flex shrink-0 flex-wrap items-baseline gap-x-2 text-sm text-neutral-300">
            {onSale && <s className="text-neutral-500">{money(p.prices.regular_price, p.prices)}</s>}
            <span>{money(p.prices.price, p.prices)}</span>
          </span>
        </div>
      </Link>
    </Reveal>
  );
}