import Header from "@/components/Header";
import CartDrawer from "@/components/CartDrawer";
import FloatingCart from "@/components/FloatingCart";
import AddedToCartToast from "@/components/AddedToCartToast";
import WelcomeNotification from "@/components/WelcomeNotification";
import JsonLd from "@/components/JsonLd";
import { siteStructuredData } from "@/lib/seo";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={siteStructuredData()} />
      <Header />
      <main className="min-h-screen lg:pt-16">{children}</main>
      <FloatingCart />
      <CartDrawer />
      <AddedToCartToast />
      <WelcomeNotification />
    </>
  );
}
