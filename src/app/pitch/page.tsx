import Link from "next/link";
import SiteChrome from "@/components/SiteChrome";

export const metadata = {
  title: "DOSEI – nouvelle boutique",
  robots: { index: false, follow: false },
};

// À REMPLIR après avoir mesuré les deux sites sur pagespeed.web.dev (onglet Mobile)
const METRICS = [
  { label: "Score de performance (mobile)", before: "82", after: "—" },
  { label: "Affichage du contenu principal (LCP)", before: "1.7 s", after: "—" },
  { label: "Décalages de mise en page (CLS)", before: "0.01", after: "—" },
];

const NEW = [
  "Entrée en 3D : le logo, le son, puis la boutique",
  "Slogan en plein écran, boutique en noir, blanc et gris",
  "Tri par type, recherche, tri par prix",
  "Pages par capsule : Casablanca, ASH, MK-ULTRA, D.K.E.K, KEEPHUSH, Merch",
  "Page par produit : galerie à swiper, zoom au survol, tailles réellement vendues",
  "Panier qui se garde, barre d’achat collée en bas sur téléphone",
  "Commande par WhatsApp, message déjà rédigé",
  "Alerte « me prévenir » sur les produits épuisés",
  "Lookbook en défilement horizontal",
  "Transitions entre les pages et curseur aux couleurs de la marque",
];

const TODO = [
  "Paiement en ligne : à brancher sur le paiement actuel de dosei.ma, avec l’accès à leur boutique",
  "Stocks et prix en direct : une liaison autorisée avec leur boutique",
  "Son d’entrée : accord des artistes ou du label pour la mise en ligne",
  "Guide des tailles : reprise du guide officiel",
];

export default function Pitch() {
  return (
    <main className="min-h-svh overflow-x-clip bg-[#0a0a0a] text-white">
      <SiteChrome />

      <div className="mx-auto max-w-5xl px-[6vw] pb-32 pt-28">
        <p className="font-slogan text-xs uppercase tracking-[0.25em] text-neutral-500">
          Proposition
        </p>
        <h1 className="font-slogan text-silver mt-3 w-fit text-[clamp(2.6rem,10vw,7rem)] font-black uppercase leading-[0.88] tracking-[-0.03em]">
          Nouvelle boutique DOSEI
        </h1>
        <p className="mt-6 max-w-xl text-neutral-400">
          Une boutique pensée pour le téléphone, là où se font les achats depuis Instagram et
          TikTok, avec l’univers de la marque dès la première seconde.
        </p>
        <Link
          href="/"
          className="font-slogan mt-8 inline-block bg-white px-6 py-4 text-sm font-black uppercase tracking-[0.15em] text-black transition hover:bg-neutral-300"
        >
          Voir le site
        </Link>

        {/* Ce qui est nouveau */}
        <section className="mt-24">
          <h2 className="font-slogan text-silver w-fit text-[clamp(1.6rem,5vw,3rem)] font-black uppercase leading-none">
            Ce qui change
          </h2>
          <ul className="mt-8 grid gap-px bg-neutral-800 md:grid-cols-2">
            {NEW.map((t) => (
              <li key={t} className="bg-[#0a0a0a] p-5 text-sm leading-relaxed text-neutral-300">
                {t}
              </li>
            ))}
          </ul>
        </section>

        {/* Mesures */}
        <section className="mt-24">
          <h2 className="font-slogan text-silver w-fit text-[clamp(1.6rem,5vw,3rem)] font-black uppercase leading-none">
            Avant / après
          </h2>
          <p className="mt-3 text-sm text-neutral-500">
            Mesures faites avec PageSpeed Insights (Google), sur mobile.
          </p>
          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
              <thead>
                <tr className="font-slogan border-b border-neutral-800 text-xs uppercase tracking-[0.15em] text-neutral-500">
                  <th className="py-3 pr-4 font-bold">Mesure</th>
                  <th className="py-3 pr-4 font-bold">Site actuel</th>
                  <th className="py-3 font-bold">Nouveau site</th>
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

        {/* Honnêteté */}
        <section className="mt-24">
          <h2 className="font-slogan text-silver w-fit text-[clamp(1.6rem,5vw,3rem)] font-black uppercase leading-none">
            Ce qui reste à brancher
          </h2>
          <ul className="mt-8 space-y-3">
            {TODO.map((t) => (
              <li key={t} className="flex gap-4 border-b border-neutral-900 pb-3 text-sm text-neutral-400">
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