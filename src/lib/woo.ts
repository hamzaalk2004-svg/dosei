import snapshot from "@/data/products.json";

const API = "https://www.dosei.ma/wp-json/wc/store/v1/products";
const HEADERS = {
  Accept: "application/json",
  "User-Agent": "Mozilla/5.0 (compatible; DOSEI-redesign-demo)",
};

export type Product = {
  id: number;
  name: string;
  slug: string;
  permalink: string;
  short_description: string;
  description: string;
  images: {
    id: number;
    src: string;
    thumbnail?: string;
    srcset?: string;
    sizes?: string;
    alt: string;
  }[];
  prices: {
    price: string;
    regular_price: string;
    currency_minor_unit: number;
    currency_code: string;
    currency_suffix: string;
  };
  is_in_stock: boolean;
  categories: { id: number; name: string; slug: string }[];
  attributes: {
    name: string;
    has_variations: boolean;
    terms: { id: number; name: string; slug: string }[] | null;
  }[];
  variations?: { id: number; attributes: { name: string; value: string }[] }[];
};

// Copie des produits faite avec scripts/snapshot.mjs (sert de secours)
const SNAPSHOT = snapshot as unknown as Product[];

function safeDecode(s: string) {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

// Appel à l'API ; en cas d'échec on note le code dans les logs de Vercel
async function get(url: string): Promise<Product[] | null> {
  try {
    const res = await fetch(url, { headers: HEADERS, next: { revalidate: 300 } });
    if (!res.ok) {
      console.error(`[woo] ${res.status} ${url}`);
      return null;
    }
    const data = await res.json();
    return Array.isArray(data) ? data : null;
  } catch (e) {
    console.error(`[woo] échec ${url}`, e);
    return null;
  }
}

export async function getProducts(perPage = 24): Promise<Product[]> {
  const live = await get(`${API}?per_page=${perPage}`);
  if (live && live.length > 0) return live;
  return SNAPSHOT.slice(0, perPage);
}

// Un produit = on le cherche dans la liste complète (une seule requête pour tout le site)
export async function getProduct(slug: string): Promise<Product | null> {
  const wanted = safeDecode(slug);
  const list = await getProducts(100);
  return list.find((p) => safeDecode(p.slug) === wanted) ?? null;
}

export function money(value: string, p: Product["prices"]) {
  const n = Number(value) / 10 ** p.currency_minor_unit;
  return `${n} ${p.currency_suffix?.trim() || p.currency_code}`;
}

function decode(s: string) {
  return s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#8217;/g, "’")
    .replace(/&#8211;/g, "–")
    .replace(/&#038;/g, "&")
    .replace(/&quot;/g, '"');
}

// Titre ou petit texte : on enlève le HTML
export function clean(s: string) {
  return decode(s.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

// Description : une liste de paragraphes en texte brut
export function paragraphs(html: string) {
  return decode(html.replace(/<br\s*\/?>|<\/p>|<\/li>/gi, "\n").replace(/<[^>]*>/g, ""))
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}