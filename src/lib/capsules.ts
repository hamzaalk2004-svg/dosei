export type Capsule = {
    title: string;
    tagline?: string;
    glow?: string; // position de la lumière derrière le titre, ex. "20% 30%"
  };
  
  // Clé = identifiant (slug) de la catégorie WooCommerce.
  // Pour le trouver : dans la boutique, clique sur un bouton de type,
  // le mot après « type= » dans l'adresse est le slug.
  export const CAPSULES: Record<string, Capsule> = {
    // Exemple à adapter :
    // "keep-hush-casablanca": {
    //   title: "Keep Hush Casablanca",
    //   tagline: "Ta phrase d'accroche",
    //   glow: "20% 30%",
    // },
  };