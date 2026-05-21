"use client";

import { useCartStore } from "@/store/cart";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import { Minus, Plus, Trash2, ShoppingBag, X } from "lucide-react";
import { Link } from "@/i18n/routing";
import { cn } from "@/lib/utils";

interface CartDrawerProps {
  locale: string;
  isOpen: boolean;
  onClose: () => void;
}

export function CartDrawer({ locale, isOpen, onClose }: CartDrawerProps) {
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const getSubtotal = useCartStore((state) => state.getSubtotal);

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-marron/30 z-50"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div
        className={cn(
          "fixed top-0 right-0 h-full w-full max-w-md bg-crema shadow-xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-greige">
          <h2 className="font-serif text-xl text-marron flex items-center gap-2">
            <ShoppingBag className="w-5 h-5" />
            Carrello
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-beige rounded-sm transition-colors"
          >
            <X className="w-5 h-5 text-marron" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingBag className="w-12 h-12 text-marron/30 mx-auto mb-4" />
              <p className="text-marron/60">Il tuo carrello è vuoto</p>
              <button
                onClick={onClose}
                className="mt-4 text-rosa hover:text-marron underline text-sm"
              >
                Continua lo shopping
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 bg-white rounded-sm p-3 border border-greige"
              >
                <div className="relative w-20 h-20 flex-shrink-0 bg-beige rounded-sm overflow-hidden">
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-marron/30 text-xs">
                      No img
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/shop/${item.slug}`}
                    locale={locale}
                    className="font-medium text-marron text-sm hover:text-rosa transition-colors line-clamp-2"
                    onClick={onClose}
                  >
                    {item.name}
                  </Link>
                  <p className="text-marron/60 text-sm mt-1">
                    €{item.price.toFixed(2)}
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="p-1 hover:bg-beige rounded-sm transition-colors"
                      >
                        <Minus className="w-4 h-4 text-marron" />
                      </button>
                      <span className="w-8 text-center text-sm font-medium text-marron">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-1 hover:bg-beige rounded-sm transition-colors"
                      >
                        <Plus className="w-4 h-4 text-marron" />
                      </button>
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="p-1 hover:bg-red-50 rounded-sm transition-colors text-marron/40 hover:text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-greige p-4 space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-marron/80">Subtotale</span>
              <span className="font-semibold text-marron text-lg">
                €{getSubtotal().toFixed(2)}
              </span>
            </div>
            <Link href="/checkout" locale={locale} onClick={onClose}>
              <Button size="lg" className="w-full">
                Procedi al checkout
              </Button>
            </Link>
            <button
              onClick={onClose}
              className="w-full text-center text-sm text-marron/60 hover:text-marron transition-colors"
            >
              Continua lo shopping
            </button>
          </div>
        )}
      </div>
    </>
  );
}
