import Link from "next/link";
import SiteChrome from "@/components/SiteChrome";

export const metadata = {
  title: "DOSEI – new shop",
  robots: { index: false, follow: false },
};

// TO FILL IN after measuring both sites on pagespeed.web.dev (Mobile tab)
const METRICS = [
  { label: "Performance score (mobile)", before: "—", after: "—" },
  { label: "Largest Contentful Paint (LCP)", before: "—", after: "—" },
  { label: "Layout shifts (CLS)", before: "—", after: "—" },
];

const NEW = [
  "3D entrance: the logo, the sound, then the shop",
  "Full-screen slogan, shop in black, white and grey",
  "Filter by type, search, sort by price",
  "One page per capsule: Casablanca, ASH, MK-ULTRA, D.K.E.K, KEEPHUSH, Merch",
  "One page per product: swipeable gallery, hover zoom, sizes that are actually sold",
  "Cart that remembers its content, buy bar pinned to the bottom on mobile",
  "Ordering through WhatsApp, with the message already written",
  "“Notify me” alert on sold-out products",
  "Lookbook with horizontal scrolling",
  "Page transitions and the brand’s logo as the cursor",
];

const TODO = [
  "Online payment: to connect to dosei.ma’s current payment, with access to their store",
  "Live stock and prices: an authorised connection with their store",
  "Entry sound: approval from the artists or the label before going live",
];

export default function Pitch() {
  return (
    <main className="min-h-svh overflow-x-clip bg-[#0a0a0a] text-white">
      <SiteChrome />

      <div className="mx-auto max-w-5xl px-[6vw] pb-32 pt-28">
        <p className="font-slogan text-xs uppercase tracking-[0.25em] text-neutral-500">
          Proposal
        </p>
        <h1 className="font-slogan text-silver mt-3 w-fit text-[clamp(2.6rem,10vw,7rem)] font-black uppercase leading-[0.88] tracking-[-0.03em]">
          New DOSEI shop
        </h1>
        <p className="mt-6 max-w-xl text-neutral-400">
          A shop designed for the phone, where purchases from Instagram and TikTok happen, with
          the brand’s universe from the very first second.
        </p>
        <Link
          href="/"
          className="font-slogan mt-8 inline-block bg-white px-6 py-4 text-sm font-black uppercase tracking-[0.15em] text-black transition hover:bg-neutral-300"
        >
          View the site
        </Link>

        {/* What's new */}
        <section className="mt-24">
          <h2 className="font-slogan text-silver w-fit text-[clamp(1.6rem,5vw,3rem)] font-black uppercase leading-none">
            What changes
          </h2>
          <ul className="mt-8 grid gap-px bg-neutral-800 md:grid-cols-2">
            {NEW.map((t) => (
              <li key={t} className="bg-[#0a0a0a] p-5 text-sm leading-relaxed text-neutral-300">
                {t}
              </li>
            ))}
          </ul>
        </section>

        {/* Measurements */}
        <section className="mt-24">
          <h2 className="font-slogan text-silver w-fit text-[clamp(1.6rem,5vw,3rem)] font-black uppercase leading-none">
            Before / after
          </h2>
          <p className="mt-3 text-sm text-neutral-500">
            Measured with PageSpeed Insights (Google), on mobile.
          </p>
          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
              <thead>
                <tr className="font-slogan border-b border-neutral-800 text-xs uppercase tracking-[0.15em] text-neutral-500">
                  <th className="py-3 pr-4 font-bold">Metric</th>
                  <th className="py-3 pr-4 font-bold">Current site</th>
                  <th className="py-3 font-bold">New site</th>
                </tr>
              </thead>
              <tbody>
                {METRICS.map((m) => (
                  <tr key={m.label} className="border-b border-neutral-900">
                    <td className="py-4 pr-4 text-neutral-300">{m.label}</td>
                    <td className="py-4 pr-4 text-neutral-500">{m.before}</td>
                    <td className="font-slogan py-4 font-bold">{m.after}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Honesty */}
        <section className="mt-24">
          <h2 className="font-slogan text-silver w-fit text-[clamp(1.6rem,5vw,3rem)] font-black uppercase leading-none">
            What’s left to connect
          </h2>
          <ul className="mt-8 space-y-3">
            {TODO.map((t) => (
              <li
                key={t}
                className="flex gap-4 border-b border-neutral-900 pb-3 text-sm text-neutral-400"
              >
                <span className="text-neutral-600">—</span>
                {t}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}