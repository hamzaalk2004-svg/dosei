import Link from "next/link";
import SiteChrome from "@/components/SiteChrome";

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col justify-center overflow-x-clip bg-[#0a0a0a] px-[6vw] pb-16 pt-28 text-white">
      <SiteChrome />
      <p className="font-slogan text-xs uppercase tracking-[0.25em] text-neutral-500">Error 404</p>
      <h1 className="font-slogan text-silver mt-3 w-fit text-[clamp(6rem,30vw,20rem)] font-black leading-[0.8] tracking-[-0.04em]">
        404
      </h1>
      <p className="font-slogan mt-8 max-w-md text-lg font-bold uppercase leading-tight">
        They can cut the page.
        <br />
        They can’t stop spring.
      </p>
      <Link
        href="/shop"
        className="font-slogan mt-10 w-fit bg-white px-6 py-4 text-sm font-black uppercase tracking-[0.15em] text-black transition hover:bg-neutral-300"
      >
        Back to the shop
      </Link>
    </main>
  );
}