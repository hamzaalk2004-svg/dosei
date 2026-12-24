"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart";
import { WHATSAPP } from "@/lib/config";



export default function CartDrawer() {
  const { items, isOpen, close, setQty, remove, total, currency } = useCart();
  const pathname = usePathname();
  const lastPath = useRef(pathname);
  useEffect(() => {
    if (lastPath.current !== pathname) {
      lastPath.current = pathname;
      close();
    }
  }, [pathname, close]);
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, close]);

  const lines = items.map(
    (i) =>
      `- ${i.qty} × ${i.name}${i.size ? ` (size ${i.size})` : ""} — ${i.price * i.qty} ${i.currency}`
  );
  const message = `Hello, I'd like to order:\n${lines.join("\n")}\n\nTotal: ${total} ${currency}`;
  const waHref = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;

  return (
    <div className={`fixed inset-0 z-[60] ${isOpen ? "" : "pointer-events-none"}`} inert={!isOpen}>
      <div
        onClick={close}
        className={`absolute inset-0 bg-black/70 transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Cart"
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-neutral-800 bg-[#0a0a0a] text-white transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-neutral-800 px-6 py-5">
          <h2 className="font-slogan text-silver w-fit text-2xl font-black uppercase">Cart</h2>
          <button
            onClick={close}
            aria-label="Close cart"
            className="-m-2 p-2 text-xl text-neutral-400 transition hover:text-white"
          >
            ✕
          </button>
        </div>

        {items.length === 0 ? (
          <p className="px-6 py-10 text-neutral-500">Your cart is empty.</p>
        ) : (
          <ul className="flex-1 overflow-y-auto px-6">
            {items.map((i) => (
              <li key={i.key} className="flex gap-4 border-b border-neutral-900 py-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={i.image}
                  alt=""
                  className="h-24 w-[4.5rem] shrink-0 bg-neutral-900 object-cover"
                />
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    <Link
                      href={`/product/${i.slug}`}
                      onClick={close}
                      className="font-anton block truncate text-base uppercase tracking-wide"
                    >
                      {i.name}
                    </Link>
                    {i.size && <p className="text-xs text-neutral-500">Size {i.size}</p>}
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center border border-neutral-700">
                      <button
                        onClick={() => setQty(i.key, i.qty - 1)}
                        aria-label="Decrease quantity"
                        className="h-10 w-10 transition hover:bg-neutral-800"
                      >
                        −
                      </button>
                      <span className="w-8 text-center text-sm">{i.qty}</span>
                      <button
                        onClick={() => setQty(i.key, i.qty + 1)}
                        aria-label="Increase quantity"
                        className="h-8 w-8 transition hover:bg-neutral-800"
                      >
                        +
                      </button>
                    </div>
                    <span className="text-sm">
                      {i.price * i.qty} {i.currency}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => remove(i.key)}
                  aria-label={`Remove ${i.name}`}
                  className="-m-2 self-start p-2 text-neutral-400 transition hover:text-white"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}

        {items.length > 0 && (
          <div className="border-t border-neutral-800 px-6 pb-[calc(env(safe-area-inset-bottom,0px)+20px)] pt-5">
            <div className="mb-4 flex items-baseline justify-between">
              <span className="font-slogan text-xs uppercase tracking-[0.2em] text-neutral-500">
              Subtotal
              </span>
              <span className="font-slogan text-xl font-black">
                {total} {currency}
              </span>
            </div>
            <Link
  href="/checkout"
  className="font-slogan block w-full bg-white px-6 py-4 text-center text-sm font-black uppercase tracking-[0.15em] text-black transition hover:bg-neutral-300"
>
  Checkout
</Link>
<a
  href={waHref}
  target="_blank"
  rel="noopener noreferrer"
  className="font-slogan mt-3 block text-center text-xs uppercase tracking-[0.15em] text-neutral-500 transition hover:text-white"
>
  or order on WhatsApp
</a>
          </div>
        )}
      </aside>
    </div>
  );
}