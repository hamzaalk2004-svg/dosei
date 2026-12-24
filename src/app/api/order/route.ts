import { NextResponse } from "next/server";
import { SHIPPING, WHATSAPP } from "@/lib/config";
import { clean, getProducts, type Product } from "@/lib/woo";

const STORE = "https://www.dosei.ma";

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

// Retrouve la déclinaison (taille) correspondante d'un produit
function variationId(p: Product, size: string | null): number | undefined {
  if (!size) return undefined;
  const attr = p.attributes.find(
    (a) => a.has_variations && (a.terms ?? []).some((t) => t.name === size)
  );
  const slug = attr?.terms?.find((t) => t.name === size)?.slug.toLowerCase();
  if (!slug) return undefined;
  return p.variations?.find((v) => v.attributes.some((a) => a.value.toLowerCase() === slug))?.id;
}

export async function POST(req: Request) {
  let body: { customer?: Record<string, unknown>; items?: unknown };
  try {
    body = await req.json();
  } catch {
    return fail("Invalid request.");
  }

  const c = body.customer ?? {};

  // Piège à robots rempli : on fait semblant que tout va bien
  if (str(c.company, 100)) return NextResponse.json({ ok: true, mode: "created", number: "0" });

  const customer = {
    firstName: str(c.firstName, 60),
    lastName: str(c.lastName, 60),
    address1: str(c.address1, 120),
    address2: str(c.address2, 120),
    city: str(c.city, 60),
    region: str(c.region, 60),
    phone: str(c.phone, 20),
    whatsapp: str(c.whatsapp, 20),
    email: str(c.email, 100),
    instagram: str(c.instagram, 60),
    notes: str(c.notes, 500),
  };

  const required = ["firstName", "lastName", "address1", "city", "phone", "whatsapp", "email", "instagram"] as const;
  if (required.some((k) => !customer[k])) return fail("Please fill in all required fields.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) return fail("Invalid email address.");
  const phoneRe = /^[+0-9 ()-]{8,20}$/;
  if (!phoneRe.test(customer.phone) || !phoneRe.test(customer.whatsapp))
    return fail("Invalid phone number.");

  const rawItems = Array.isArray(body.items) ? body.items.slice(0, 12) : [];
  if (rawItems.length === 0) return fail("Your cart is empty.");

  // Les prix viennent des produits, jamais du téléphone du client
  const products = await getProducts(100);
  const lines: { p: Product; qty: number; size: string | null; vid?: number; unit: number }[] = [];

  for (const r of rawItems) {
    const it = (r ?? {}) as { productId?: unknown; size?: unknown; qty?: unknown };
    const p = products.find((x) => x.id === it.productId);
    if (!p) return fail("A product in your cart is no longer available.");
    if (!p.is_in_stock) return fail(`“${clean(p.name)}” is sold out.`);

    const q = Number(it.qty);
    const qty = Number.isFinite(q) ? Math.min(9, Math.max(1, Math.floor(q))) : 1;
    const size = typeof it.size === "string" ? it.size : null;

    const variable = (p.variations?.length ?? 0) > 0;
    const vid = variable ? variationId(p, size) : undefined;
    if (variable && !vid) return fail(`Please choose an available size for “${clean(p.name)}”.`);

    const unit = Number(p.prices.price) / 10 ** p.prices.currency_minor_unit;
    lines.push({ p, qty, size, vid, unit });
  }

  const subtotal = lines.reduce((n, l) => n + l.unit * l.qty, 0);
  const total = subtotal + SHIPPING;

  const message = [
    "Hello, I'd like to order:",
    ...lines.map(
      (l) =>
        `- ${l.qty} × ${clean(l.p.name)}${l.size ? ` (size ${l.size})` : ""} — ${l.unit * l.qty} DH`
    ),
    "",
    `Shipping: ${SHIPPING} DH`,
    `Total: ${total} DH (cash on delivery)`,
    "",
    `${customer.firstName} ${customer.lastName}`,
    `${customer.address1}${customer.address2 ? `, ${customer.address2}` : ""}, ${customer.city}`,
    `Phone: ${customer.phone} · WhatsApp: ${customer.whatsapp}`,
    `Email: ${customer.email} · Instagram: ${customer.instagram}`,
    customer.notes ? `Notes: ${customer.notes}` : "",
  ]
    .filter((l, i, a) => l !== "" || a[i - 1] !== "")
    .join("\n");
  const whatsappUrl = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;

  // ===== Mode démo : pas de clé, la commande part sur WhatsApp =====
  const key = process.env.WC_CONSUMER_KEY;
  const secret = process.env.WC_CONSUMER_SECRET;
  if (!key || !secret) {
    return NextResponse.json({ ok: true, mode: "whatsapp", whatsappUrl });
  }

  // ===== Mode réel : on crée la commande dans la boutique =====
  const address = {
    first_name: customer.firstName,
    last_name: customer.lastName,
    address_1: customer.address1,
    address_2: customer.address2,
    city: customer.city,
    state: customer.region,
    postcode: "",
    country: "MA",
  };

  try {
    const res = await fetch(`${STORE}/wp-json/wc/v3/orders`, {
      method: "POST",
      cache: "no-store",
      headers: {
        Authorization: `Basic ${Buffer.from(`${key}:${secret}`).toString("base64")}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        payment_method: "cod",
        payment_method_title: "Cash on delivery",
        set_paid: false,
        status: "processing",
        billing: { ...address, email: customer.email, phone: customer.phone },
        shipping: address,
        customer_note: customer.notes,
        line_items: lines.map((l) => ({
          product_id: l.p.id,
          quantity: l.qty,
          ...(l.vid ? { variation_id: l.vid } : {}),
        })),
        shipping_lines: [
          { method_id: "flat_rate", method_title: "Flat rate", total: String(SHIPPING) },
        ],
        meta_data: [
          { key: "WhatsApp", value: customer.whatsapp },
          { key: "Instagram", value: customer.instagram },
          { key: "Source", value: "new shop" },
        ],
      }),
    });

    const order: { number?: string; id?: number; message?: string } = await res.json();
    if (!res.ok) {
      console.error("[order]", res.status, order.message);
      return NextResponse.json(
        {
          ok: false,
          error: "We couldn’t place your order. Please try again or order on WhatsApp.",
          whatsappUrl,
        },
        { status: 502 }
      );
    }
    return NextResponse.json({ ok: true, mode: "created", number: order.number ?? order.id });
  } catch (e) {
    console.error("[order] échec", e);
    return NextResponse.json(
      { ok: false, error: "We couldn’t reach the store. Please order on WhatsApp.", whatsappUrl },
      { status: 502 }
    );
  }
}