const API = "https://www.dosei.ma/wp-json/wc/store/v1/products";

export type Product = {
  id: number;
  name: string;
  slug: string;
  permalink: string;
  short_description: string;
  description: string;
  images: { id: number; src: string; alt: string }[];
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
};

export async function getProducts(perPage = 24): Promise<Product[]> {
  try {
    const res = await fetch(`${API}?per_page=${perPage}`, { next: { revalidate: 300 } });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export async function getProduct(slug: string): Promise<Product | null> {
  try {
    const res = await fetch(`${API}?slug=${encodeURIComponent(slug)}`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    const list: Product[] = await res.json();
    return list[0] ?? null;
  } catch {
    return null;
  }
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