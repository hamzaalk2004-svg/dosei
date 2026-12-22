import { mkdir, writeFile } from "node:fs/promises";

const res = await fetch(
  "https://www.dosei.ma/wp-json/wc/store/v1/products?per_page=100",
  { headers: { Accept: "application/json" } }
);
if (!res.ok) throw new Error(`L'API a répondu ${res.status}`);

const products = await res.json();
await mkdir("src/data", { recursive: true });
await writeFile("src/data/products.json", JSON.stringify(products));
console.log(`${products.length} produits sauvegardés`);