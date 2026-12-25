"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const SHOP_LINKS = [
  { label: "Shop", href: "/shop" },
  { label: "Lookbook", href: "/lookbook" },
];

// Liens repris du site officiel de la marque
const BRAND_LINKS = [
  { label: "Keep Hush Casablanca", href: "https://www.dosei.ma/?page_id=26337" },
  { label: "Egregore", href: "https://egregore.ma/" },
];

const LEGAL_LINKS = [
  { label: "General conditions of sale", href: "https://www.dosei.ma/general-conditions-of-sale/" },
  { label: "Terms of use", href: "https://www.dosei.ma/terms-of-use/" },
  { label: "Contact", href: "https://www.dosei.ma/contact/" },
];

const linkClass =
  "font-slogan text-xs uppercase tracking-[0.15em] text-neutral-400 transition hover:text-white";

export default function SiteFooter() {
  const pathname = usePathname();
  if (pathname === "/") return null; // pas de pied de page sur l'entrée

  // Sur la fiche produit, la barre d'achat fixe cache le bas de la page (téléphone)
  const bottomBar = pathname.startsWith("/product/");

  return (
    <footer
      className={`border-t border-neutral-900 bg-[#0a0a0a] px-[6vw] pt-16 text-white ${
        bottomBar ? "pb-28 lg:pb-12" : "pb-12"
      }`}
    >
      <p className="font-slogan text-silver w-fit text-[clamp(1.4rem,4vw,2.6rem)] font-black uppercase leading-[0.95] tracking-[-0.01em]">
        They can cut all the flowers
        <br />
        but they can’t stop spring
      </p>

      <div className="mt-12 grid gap-10 md:grid-cols-[auto_1fr_1fr] md:gap-16">
        <svg viewBox="0 0 200 200" width="56" height="56" fill="#fff" aria-hidden="true">
          <path d="M33 33H80V41H41V80H33Z" />
          <path d="M167 33H120V41H159V80H167Z" />
          <path d="M33 167H80V159H41V120H33Z" />
          <path d="M167 167H120V159H159V120H167Z" />
          <path d="M63 70H89L76 93Z" />
          <path d="M111 70H137L124 93Z" />
          <path d="M87 113H113L100 138Z" />
        </svg>

        <nav aria-label="Shop" className="flex flex-col gap-4">
          {SHOP_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={linkClass}>
              {l.label}
            </Link>
          ))}
          {BRAND_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              {l.label} ↗
            </a>
          ))}
        </nav>

        <nav aria-label="Legal" className="flex flex-col gap-4">
          {LEGAL_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              {l.label} ↗
            </a>
          ))}
        </nav>
      </div>

      <p className="font-slogan mt-12 text-xs uppercase tracking-[0.2em] text-neutral-500">
        © 2026 DOSEI
      </p>
    </footer>
  );
}