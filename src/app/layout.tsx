import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import CartDrawer from "@/components/CartDrawer";
import Cursor from "@/components/Cursor";
import PageTransition from "@/components/PageTransition";
import { CartProvider } from "@/lib/cart";
import { SoundProvider } from "@/lib/sound";
import "./globals.css";

// Police principale du site. Montserrat en attendant le fichier Anthemia.
const anthemia = Montserrat({
  subsets: ["latin"],
  weight: ["500", "700", "900"],
  variable: "--font-anthemia",
});

export const metadata: Metadata = {
  title: "DOSEI",
  description: "DOSEI – generating electricity from asphalt",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={`${anthemia.variable} antialiased`}>
        <CartProvider>
          <SoundProvider>
            {children}
            <CartDrawer />
          </SoundProvider>
        </CartProvider>
        <PageTransition />
        <Cursor />
      </body>
    </html>
  );
}