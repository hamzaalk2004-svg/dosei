export type Capsule = {
  title: string;
  tagline?: string; // ta phrase d'accroche, à ajouter avec tes mots
  glow?: string; // position de la lumière derrière le titre
};

// Clé = identifiant de la catégorie sur dosei.ma (le dernier mot de /product-category/xxx/)
export const CAPSULES: Record<string, Capsule> = {
  "casablanca-capsule": { title: "Casablanca capsule", glow: "20% 30%" },
  ash: { title: "ASH", glow: "80% 20%" },
  "mk-ultra": { title: "MK-ULTRA", glow: "50% 0%" },
  "d-k-e-k": { title: "D.K.E.K", glow: "30% 70%" },
  keephush: { title: "KEEPHUSH", glow: "70% 60%" },
  merch: { title: "Merch", glow: "50% 50%" },
};