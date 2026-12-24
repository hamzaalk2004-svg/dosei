import CheckoutForm from "@/components/CheckoutForm";
import SiteChrome from "@/components/SiteChrome";

export const metadata = {
  title: "Checkout – DOSEI",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <main className="min-h-svh overflow-x-clip bg-[#0a0a0a] text-white">
      <SiteChrome />
      <div className="mx-auto max-w-5xl px-[6vw] pb-24 pt-28">
        <h1 className="font-slogan text-silver mb-10 w-fit text-[clamp(2.4rem,9vw,5.5rem)] font-black uppercase leading-[0.9] tracking-[-0.02em]">
          Checkout
        </h1>
        <CheckoutForm />
      </div>
    </main>
  );
}