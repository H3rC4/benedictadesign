"use client";

import { useState } from "react";
import { useCartStore } from "@/store/cart";
import { CartDrawer } from "@/components/domain/CartDrawer";
import { ShoppingCart } from "lucide-react";

interface CartButtonProps {
  locale: string;
}

export function CartButton({ locale }: CartButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const totalItems = useCartStore((state) => state.getTotalItems());

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="relative text-marron hover:text-rosa transition-colors"
        aria-label="Apri carrello"
      >
        <ShoppingCart className="w-5 h-5" />
        {totalItems > 0 && (
          <span className="absolute -top-2 -right-2 bg-rosa text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
            {totalItems}
          </span>
        )}
      </button>
      <CartDrawer locale={locale} isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
