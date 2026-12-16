import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import CartDrawer from "@/components/CartDrawer";
import AddedToCartToast from "@/components/AddedToCartToast";
import WelcomeNotification from "@/components/WelcomeNotification";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import { getSiteInfo } from "@/lib/data";
import { siteStructuredData } from "@/lib/seo";

// Hours and store links come from Admin → Settings; refresh them once a minute.
export const revalidate = 60;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const info = await getSiteInfo();

  return (
    <>
      <JsonLd data={siteStructuredData(info)} />
      <Header />
      <main className="pt-16 min-h-screen">{children}</main>
      <Footer info={info} />
      <BottomNav />
      <CartDrawer />
      <AddedToCartToast />
      <WelcomeNotification />
    </>
  );
}
