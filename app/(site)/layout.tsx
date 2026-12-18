import Header from "@/components/Header";
import CartDrawer from "@/components/CartDrawer";
import FloatingCart from "@/components/FloatingCart";
import BottomNav from "@/components/BottomNav";
import AddedToCartToast from "@/components/AddedToCartToast";
import WelcomeNotification from "@/components/WelcomeNotification";
import JsonLd from "@/components/JsonLd";
import { siteStructuredData } from "@/lib/seo";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={siteStructuredData()} />
      <Header />
      <main className="min-h-screen pb-24 has-[#home]:pb-0 lg:pt-16 lg:pb-0">{children}</main>
      <BottomNav />
      <FloatingCart />
      <CartDrawer />
      <AddedToCartToast />
      <WelcomeNotification />
    </>
  );
}
