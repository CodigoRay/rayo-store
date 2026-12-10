"use client";

import { useState } from "react";
import { Check, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "./cart-provider";

export default function AddToCartButton({ slug, disabled = false, demo = false, className = "" }: { slug: string; disabled?: boolean; demo?: boolean; className?: string }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  function handleAdd() {
    if (disabled) return;
    add(slug);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  }

  return (
    <button type="button" className={`button button-primary add-cart-button ${className}`} onClick={handleAdd} disabled={disabled}>
      {added ? <Check size={17} /> : demo ? <Plus size={17} /> : <ShoppingBag size={17} />}
      {disabled ? "Agotado" : added ? "Agregado" : demo ? "Agregar muestra" : "Agregar a la bolsa"}
    </button>
  );
}
