import { NextResponse } from "next/server";
import { getProduct, getProducts } from "@/lib/woo";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get("slug");

  // On interroge l'API directement pour voir ce que Vercel reçoit
  const apiStatus = await fetch(
    "https://www.dosei.ma/wp-json/wc/store/v1/products?per_page=1",
    { headers: { Accept: "application/json" }, cache: "no-store" }
  )
    .then((r) => r.status)
    .catch(() => "erreur réseau");

  const all = await getProducts(100);

  return NextResponse.json({
    apiStatus,
    productCount: all.length,
    firstSlugs: all.slice(0, 8).map((p) => p.slug),
    slugTested: slug,
    slugFound: slug ? Boolean(await getProduct(slug)) : null,
  });
}