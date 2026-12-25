import Link from "next/link";
import HScroll from "@/components/HScroll";
import SiteChrome from "@/components/SiteChrome";
import { clean, getProducts } from "@/lib/woo";

export const metadata = { title: "Lookbook – DOSEI" };

export default async function Lookbook() {
  const products = await getProducts(100);

  const shots = products
    .map((p) => ({ p, img: p.images[1] ?? p.images[0] }))
    .filter((s) => s.img)
    .slice(0, 30);

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <main className="min-h-svh overflow-x-clip bg-[#0a0a0a] text-white">
      <SiteChrome />

      <div className="px-[6vw] pt-24">
        <Link
          href="/shop"
          className="font-slogan text-xs uppercase tracking-[0.2em] text-neutral-500 transition hover:text-white"
        >
          ‹ Shop
        </Link>
      </div>

      <HScroll>
        <div className="flex h-[calc(72svh-3.5rem)] w-[min(80vw,26rem)] shrink-0 flex-col justify-end">
          <h1 className="font-slogan text-silver w-fit text-[clamp(3rem,9vw,6rem)] font-black uppercase leading-[0.9] tracking-[-0.02em]">
            Look
            <br />
            book
          </h1>
          <p className="font-slogan mt-4 text-xs uppercase tracking-[0.2em] text-neutral-500">
            {shots.length} pieces — keep scrolling
          </p>
        </div>

        {shots.map(({ p, img }, i) => (
          <Link
            key={p.id}
            href={`/product/${p.slug}`}
            className="group block w-[calc((72svh_-_3.5rem)_*_0.75)] shrink-0"
          >
            <div className="aspect-[3/4] h-[calc(72svh-3.5rem)] overflow-hidden bg-neutral-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.src}
                srcSet={img.srcset || undefined}
sizes="(min-width: 768px) 28rem, 70vw"
                alt={clean(img.alt || p.name)}
                loading={i < 3 ? "eager" : "lazy"}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover grayscale transition duration-500 group-hover:scale-105 group-hover:grayscale-0"
              />
            </div>
            <p className="font-slogan mt-3 flex justify-between gap-4 text-xs uppercase tracking-[0.15em]">
              <span>{pad(i + 1)}</span>
              <span className="truncate text-neutral-400">{clean(p.name)}</span>
            </p>
          </Link>
        ))}
      </HScroll>
    </main>
  );
}