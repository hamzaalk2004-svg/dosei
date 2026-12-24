"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { SHIPPING } from "@/lib/config";

type Values = {
  firstName: string;
  lastName: string;
  address1: string;
  address2: string;
  city: string;
  region: string;
  phone: string;
  whatsapp: string;
  email: string;
  instagram: string;
  notes: string;
  company: string; // piège à robots : reste vide pour un humain
};

const EMPTY: Values = {
  firstName: "",
  lastName: "",
  address1: "",
  address2: "",
  city: "",
  region: "",
  phone: "",
  whatsapp: "",
  email: "",
  instagram: "",
  notes: "",
  company: "",
};

type Done = { kind: "created"; number: string } | { kind: "whatsapp"; url: string };

const input =
  "w-full border border-neutral-700 bg-transparent px-4 py-3 text-base text-white outline-none transition placeholder:text-neutral-600 focus:border-white";

function Field({
  label,
  ar,
  required,
  error,
  children,
}: {
  label: string;
  ar?: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="font-slogan mb-2 flex items-baseline justify-between gap-3 text-xs uppercase tracking-[0.15em] text-neutral-400">
        <span>
          {label}
          {required && " *"}
        </span>
        {ar && (
          <span dir="rtl" className="normal-case tracking-normal">
            {ar}
          </span>
        )}
      </span>
      {children}
      {error && <span className="mt-1 block text-xs text-red-400">{error}</span>}
    </label>
  );
}

export default function CheckoutForm() {
  const { items, total, currency, clear } = useCart();
  const [v, setV] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>({});
  const [sending, setSending] = useState(false);
  const [serverError, setServerError] = useState<{ message: string; url?: string } | null>(null);
  const [done, setDone] = useState<Done | null>(null);

  const set =
    (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setV((prev) => ({ ...prev, [k]: e.target.value }));

  const validate = () => {
    const e: Partial<Record<keyof Values, string>> = {};
    const required: (keyof Values)[] = [
      "firstName",
      "lastName",
      "address1",
      "city",
      "phone",
      "whatsapp",
      "email",
      "instagram",
    ];
    required.forEach((k) => {
      if (!v[k].trim()) e[k] = "Required";
    });
    const phoneRe = /^[+0-9 ()-]{8,20}$/;
    if (v.phone.trim() && !phoneRe.test(v.phone.trim())) e.phone = "Invalid number";
    if (v.whatsapp.trim() && !phoneRe.test(v.whatsapp.trim())) e.whatsapp = "Invalid number";
    if (v.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim()))
      e.email = "Invalid email";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (sending || !validate()) return;
    setSending(true);
    setServerError(null);
    try {
      const res = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // On n'envoie aucun prix : le serveur les recalcule lui-même
        body: JSON.stringify({
          customer: v,
          items: items.map((i) => ({ productId: i.productId, size: i.size, qty: i.qty })),
        }),
      });
      const data = await res.json();
      if (data.ok && data.mode === "created") {
        clear();
        setDone({ kind: "created", number: String(data.number) });
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (data.ok && data.mode === "whatsapp") {
        setDone({ kind: "whatsapp", url: data.whatsappUrl });
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        setServerError({ message: data.error ?? "Something went wrong.", url: data.whatsappUrl });
      }
    } catch {
      setServerError({ message: "Network error. Please try again." });
    } finally {
      setSending(false);
    }
  };

  const bigBtn =
    "font-slogan block w-full bg-white px-6 py-4 text-center text-sm font-black uppercase tracking-[0.15em] text-black transition hover:bg-neutral-300";

  /* ===== Écrans de fin ===== */
  if (done?.kind === "created") {
    return (
      <div className="max-w-xl">
        <h2 className="font-slogan text-silver w-fit text-3xl font-black uppercase">Order received</h2>
        <p className="mt-4 text-neutral-300">
          Order #{done.number}. We’ll contact you on WhatsApp to confirm the delivery. You pay in
          cash when it arrives.
        </p>
        <Link href="/shop" className={`${bigBtn} mt-8`}>
          Back to the shop
        </Link>
      </div>
    );
  }

  if (done?.kind === "whatsapp") {
    return (
      <div className="max-w-xl">
        <h2 className="font-slogan text-silver w-fit text-3xl font-black uppercase">Almost there</h2>
        <p className="mt-4 text-neutral-300">
          Demo mode: the shop isn’t connected to the store’s order system yet. Send your order on
          WhatsApp to confirm it.
        </p>
        <a href={done.url} target="_blank" rel="noopener noreferrer" className={`${bigBtn} mt-8`}>
          Send on WhatsApp
        </a>
        <Link
          href="/shop"
          className="font-slogan mt-4 block text-center text-xs uppercase tracking-[0.15em] text-neutral-500 transition hover:text-white"
        >
          Back to the shop
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div>
        <p className="text-neutral-400">Your cart is empty.</p>
        <Link href="/shop" className={`${bigBtn} mt-8 max-w-xs`}>
          Back to the shop
        </Link>
      </div>
    );
  }

  /* ===== Formulaire ===== */
  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:gap-16">
      {/* Récapitulatif (en haut sur téléphone) */}
      <aside className="lg:order-2">
        <div className="border border-neutral-800 p-5 lg:sticky lg:top-24">
          <h2 className="font-slogan mb-4 text-xs uppercase tracking-[0.2em] text-neutral-400">
            Your order
          </h2>
          <ul>
            {items.map((i) => (
              <li key={i.key} className="flex gap-3 border-b border-neutral-900 py-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={i.image}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-16 w-12 shrink-0 bg-neutral-900 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-anton truncate text-sm uppercase tracking-wide">{i.name}</p>
                  <p className="text-xs text-neutral-500">
                    {i.size ? `Size ${i.size} · ` : ""}Qty {i.qty}
                  </p>
                </div>
                <span className="shrink-0 text-sm">
                  {i.price * i.qty} {i.currency}
                </span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between text-neutral-400">
              <dt>Subtotal</dt>
              <dd>
                {total} {currency}
              </dd>
            </div>
            <div className="flex justify-between text-neutral-400">
              <dt>Shipping (flat rate)</dt>
              <dd>
                {SHIPPING} {currency}
              </dd>
            </div>
            <div className="font-slogan flex justify-between border-t border-neutral-800 pt-3 text-base font-black">
              <dt>Total</dt>
              <dd>
                {total + SHIPPING} {currency}
              </dd>
            </div>
          </dl>
        </div>
      </aside>

      <form onSubmit={submit} noValidate className="space-y-5 lg:order-1">
        <h2 className="font-slogan text-silver w-fit text-2xl font-black uppercase">
          Billing &amp; shipping
        </h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="First name" ar="السمية" required error={errors.firstName}>
            <input className={input} value={v.firstName} onChange={set("firstName")} autoComplete="given-name" />
          </Field>
          <Field label="Last name" ar="الكنية" required error={errors.lastName}>
            <input className={input} value={v.lastName} onChange={set("lastName")} autoComplete="family-name" />
          </Field>
        </div>

        <Field label="Street address" ar="العنوان" required error={errors.address1}>
          <input
            className={input}
            value={v.address1}
            onChange={set("address1")}
            autoComplete="address-line1"
            placeholder="House number and street name"
          />
        </Field>

        <Field label="Apartment, suite, unit (optional)">
          <input className={input} value={v.address2} onChange={set("address2")} autoComplete="address-line2" />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Town / City" ar="المدينة" required error={errors.city}>
            <input className={input} value={v.city} onChange={set("city")} autoComplete="address-level2" />
          </Field>
          <Field label="Region (optional)">
            <input className={input} value={v.region} onChange={set("region")} autoComplete="address-level1" />
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Phone" ar="رقم الهاتف" required error={errors.phone}>
            <input className={input} type="tel" inputMode="tel" value={v.phone} onChange={set("phone")} autoComplete="tel" />
          </Field>
          <Field label="WhatsApp" ar="رقم واتساب" required error={errors.whatsapp}>
            <input className={input} type="tel" inputMode="tel" value={v.whatsapp} onChange={set("whatsapp")} />
          </Field>
        </div>

        <Field label="Email address" ar="البريد الإلكتروني" required error={errors.email}>
          <input className={input} type="email" inputMode="email" value={v.email} onChange={set("email")} autoComplete="email" />
        </Field>

        <Field label="Instagram username" required error={errors.instagram}>
          <input className={input} value={v.instagram} onChange={set("instagram")} autoCapitalize="none" autoCorrect="off" />
        </Field>

        <Field label="Order notes (optional)">
          <textarea
            className={`${input} min-h-24 resize-y`}
            value={v.notes}
            onChange={set("notes")}
            placeholder="Notes about your order, e.g. special notes for delivery."
          />
        </Field>

        {/* Piège à robots */}
        <input
          type="text"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
          value={v.company}
          onChange={set("company")}
        />

        <div className="border border-neutral-800 p-5">
          <p className="font-slogan text-sm font-bold uppercase">
            Cash on delivery <span dir="rtl" className="normal-case">ما تخلص حتى توصلك</span>
          </p>
          <p className="mt-1 text-sm text-neutral-400">Pay with cash upon delivery.</p>
        </div>

        {serverError && (
          <div className="border border-red-400/50 p-4 text-sm text-red-300">
            <p>{serverError.message}</p>
            {serverError.url && (
              <a href={serverError.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block underline">
                Order on WhatsApp instead
              </a>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={sending}
          className={`${bigBtn} disabled:cursor-wait disabled:opacity-60`}
        >
          {sending ? "Sending…" : "Place order · خلص"}
        </button>

        <p className="text-xs leading-relaxed text-neutral-500">
          By placing your order, you accept the{" "}
          <a
            href="https://www.dosei.ma/general-conditions-of-sale/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline transition hover:text-white"
          >
            general conditions of sale
          </a>
          .
        </p>
      </form>
    </div>
  );
}