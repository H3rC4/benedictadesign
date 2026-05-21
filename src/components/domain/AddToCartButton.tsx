"use client";

import { useState } from "react";
import { useCartStore } from "@/store/cart";
import { Button } from "@/components/ui/Button";
import { ShoppingCart, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface AddToCartButtonProps {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    image_url?: string;
    type: string;
  };
  className?: string;
}

export function AddToCartButton({ product, className }: AddToCartButtonProps) {
  const [added, setAdded] = useState(false);
  const addItem = useCartStore((state) => state.addItem);

  const handleAdd = () => {
    addItem({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      quantity: 1,
      imageUrl: product.image_url,
      type: product.type,
    });

    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <Button
      onClick={handleAdd}
      size="lg"
      className={cn("w-full md:w-auto", className)}
    >
      {added ? (
        <>
          <Check className="w-5 h-5 mr-2" />
          Aggiunto!
        </>
      ) : (
        <>
          <ShoppingCart className="w-5 h-5 mr-2" />
          Aggiungi al carrello
        </>
      )}
    </Button>
  );
}
