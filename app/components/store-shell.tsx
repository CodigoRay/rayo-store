import StoreHeader from "./store-header";
import SiteFooter from "./site-footer";
import { CartProvider } from "./cart-provider";

export default function StoreShell({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <StoreHeader />
      {children}
      <SiteFooter />
    </CartProvider>
  );
}
