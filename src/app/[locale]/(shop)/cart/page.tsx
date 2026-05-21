"use client";

import { useCartStore } from "@/store/cart";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { Link } from "@/i18n/routing";

export default function CartPage() {
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const getSubtotal = useCartStore((state) => state.getSubtotal);

  const subtotal = getSubtotal();
  const shipping = subtotal > 50 ? 0 : 6.9;
  const total = subtotal + shipping;

  if (items.length === 0) {
    return (
      <main className="flex-1 py-16 px-4">
        <div className="max-w-xl mx-auto text-center">
          <ShoppingBag className="w-16 h-16 text-marron/30 mx-auto mb-6" />
          <h1 className="font-serif text-3xl text-marron mb-4">
            Il tuo carrello è vuoto
          </h1>
          <p className="text-marron/60 mb-8">
            Aggiungi dei prodotti per iniziare lo shopping.
          </p>
          <Link href="/shop">
            <Button size="lg">Scopri i prodotti</Button>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        <h1 className="font-serif text-3xl text-marron mb-8">Carrello</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 bg-white rounded-sm p-4 border border-greige"
              >
                <div className="relative w-24 h-24 flex-shrink-0 bg-beige rounded-sm overflow-hidden">
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      className="object-cover"
                      sizes="96px"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-marron/30 text-xs">
                      No img
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <Link href={`/shop/${item.slug}`}>
                    <h3 className="font-medium text-marron hover:text-rosa transition-colors">
                      {item.name}
                    </h3>
                  </Link>
                  <p className="text-marron/60 text-sm mt-1">
                    €{item.price.toFixed(2)} ciascuno
                  </p>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="p-1.5 hover:bg-beige rounded-sm transition-colors border border-greige"
                      >
                        <Minus className="w-4 h-4 text-marron" />
                      </button>
                      <span className="w-10 text-center font-medium text-marron">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-1.5 hover:bg-beige rounded-sm transition-colors border border-greige"
                      >
                        <Plus className="w-4 h-4 text-marron" />
                      </button>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-semibold text-marron">
                        €{(item.price * item.quantity).toFixed(2)}
                      </span>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="p-2 hover:bg-red-50 rounded-sm transition-colors text-marron/40 hover:text-red-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <Link href="/shop">
              <Button variant="ghost" className="mt-4">
                Continua lo shopping
              </Button>
            </Link>
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-sm border border-greige p-6 sticky top-24">
              <h2 className="font-serif text-xl text-marron mb-6">
                Riepilogo
              </h2>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-marron/60">Subtotale</span>
                  <span className="text-marron">€{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-marron/60">Spedizione</span>
                  <span className="text-marron">
                    {shipping === 0 ? (
                      <span className="text-oliva">Gratis</span>
                    ) : (
                      `€${shipping.toFixed(2)}`
                    )}
                  </span>
                </div>
                {shipping > 0 && subtotal < 50 && (
                  <p className="text-xs text-marron/60">
                    Spedizione gratuita per ordini superiori a €50
                  </p>
                )}
                <div className="flex justify-between font-semibold text-lg pt-3 border-t border-greige">
                  <span className="text-marron">Totale</span>
                  <span className="text-marron">€{total.toFixed(2)}</span>
                </div>
              </div>

              <Link href="/checkout">
                <Button size="lg" className="w-full">
                  Procedi al checkout
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
