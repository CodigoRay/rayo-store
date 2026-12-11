"use client";
import { useCart } from "@/app/components/cart-provider";
export default function ClearCartButton() {
  const { clear } = useCart();
  return <button className="button button-primary" type="button" onClick={clear}>Vaciar bolsa</button>;
}
