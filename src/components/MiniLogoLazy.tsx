"use client";

import dynamic from "next/dynamic";

// La 3D se charge après le contenu, pas avant
const MiniLogo = dynamic(() => import("@/components/MiniLogo"), { ssr: false });

export default MiniLogo;