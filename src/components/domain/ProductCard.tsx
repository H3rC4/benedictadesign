import { Link } from "@/i18n/routing";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import Image from "next/image";

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    compare_at_price?: number | null;
    image_url?: string;
    type: string;
    is_featured?: boolean;
  };
  locale: string;
}

export function ProductCard({ product, locale }: ProductCardProps) {
  const discount =
    product.compare_at_price && product.compare_at_price > product.price
      ? Math.round(
          ((product.compare_at_price - product.price) / product.compare_at_price) * 100
        )
      : null;

  return (
    <Card className="group hover:shadow-md transition-shadow duration-200">
      <Link href={`/shop/${product.slug}`} locale={locale}>
        <div className="relative aspect-[4/5] overflow-hidden bg-beige">
          {product.image_url ? (
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-beige text-marron/40">
              <span className="text-sm">Nessuna immagine</span>
            </div>
          )}
          {product.is_featured && (
            <div className="absolute top-3 left-3">
              <Badge variant="primary">In evidenza</Badge>
            </div>
          )}
          {discount && (
            <div className="absolute top-3 right-3">
              <Badge variant="warning">-{discount}%</Badge>
            </div>
          )}
          {product.type === "customizable" && (
            <div className="absolute bottom-3 left-3">
              <Badge variant="secondary">Personalizzabile</Badge>
            </div>
          )}
          {product.type === "digital" && (
            <div className="absolute bottom-3 left-3">
              <Badge variant="success">Digitale</Badge>
            </div>
          )}
        </div>
      </Link>
      <CardContent className="p-4">
        <Link href={`/shop/${product.slug}`} locale={locale}>
          <h3 className="font-serif text-lg text-marron mb-2 group-hover:text-rosa transition-colors">
            {product.name}
          </h3>
        </Link>
        <div className="flex items-center gap-2">
          <span className="text-lg font-semibold text-marron">
            €{product.price.toFixed(2)}
          </span>
          {product.compare_at_price && (
            <span className="text-sm text-marron/50 line-through">
              €{product.compare_at_price.toFixed(2)}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
