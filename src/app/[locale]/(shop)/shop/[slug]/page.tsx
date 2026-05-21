import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { AddToCartButton } from "@/components/domain/AddToCartButton";
import { Badge } from "@/components/ui/Badge";
import Image from "next/image";

interface ProductPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { locale, slug } = await params;
  const t = await getTranslations("product");

  const supabase = createAdminClient();
  const { data: product } = await supabase
    .from("products")
    .select("*, product_images(*)")
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  if (!product) {
    notFound();
  }

  const discount =
    product.compare_at_price && product.compare_at_price > product.price
      ? Math.round(
          ((product.compare_at_price - product.price) / product.compare_at_price) * 100
        )
      : null;

  return (
    <main className="flex-1 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Gallery */}
          <div className="space-y-4">
            <div className="relative aspect-square rounded-sm overflow-hidden bg-beige">
              {product.product_images?.[0]?.url ? (
                <Image
                  src={product.product_images[0].url}
                  alt={product.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  priority
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-beige text-marron/40">
                  <span>Nessuna immagine</span>
                </div>
              )}
            </div>
            {product.product_images && product.product_images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.product_images.slice(1).map((img: any) => (
                  <div
                    key={img.id}
                    className="relative aspect-square rounded-sm overflow-hidden bg-beige cursor-pointer hover:opacity-80 transition-opacity"
                  >
                    <Image
                      src={img.url}
                      alt={img.alt_text || product.name}
                      fill
                      className="object-cover"
                      sizes="150px"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex flex-col">
            <div className="flex gap-2 mb-4">
              {product.type === "customizable" && (
                <Badge variant="secondary">{t("customize")}</Badge>
              )}
              {product.type === "digital" && (
                <Badge variant="success">{t("digital_consent")}</Badge>
              )}
              {product.is_featured && <Badge variant="primary">In evidenza</Badge>}
            </div>

            <h1 className="font-serif text-3xl md:text-4xl text-marron mb-4">
              {product.name}
            </h1>

            <div className="flex items-center gap-3 mb-6">
              <span className="text-2xl font-semibold text-marron">
                €{product.price.toFixed(2)}
              </span>
              {product.compare_at_price && (
                <>
                  <span className="text-lg text-marron/50 line-through">
                    €{product.compare_at_price.toFixed(2)}
                  </span>
                  {discount && (
                    <Badge variant="warning">-{discount}%</Badge>
                  )}
                </>
              )}
            </div>

            {product.short_description && (
              <p className="text-marron/80 mb-6 leading-relaxed">
                {product.short_description}
              </p>
            )}

            {product.type === "customizable" && (
              <div className="bg-beige/50 border border-greige rounded-sm p-4 mb-6">
                <p className="text-sm text-marron/80">
                  <span className="font-medium">Nota:</span> {t("custom_disclaimer")}
                </p>
              </div>
            )}

            <div className="mt-auto pt-6">
              <AddToCartButton
                product={{
                  id: product.id,
                  name: product.name,
                  slug: product.slug,
                  price: product.price,
                  image_url: product.product_images?.[0]?.url,
                  type: product.type,
                }}
              />
            </div>

            {product.description && (
              <div className="mt-8 pt-8 border-t border-greige">
                <h2 className="font-serif text-xl text-marron mb-4">Descrizione</h2>
                <div className="text-marron/80 leading-relaxed whitespace-pre-line">
                  {product.description}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
