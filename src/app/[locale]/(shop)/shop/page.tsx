import { getTranslations } from "next-intl/server";
import { ProductCard } from "@/components/domain/ProductCard";
import { createAdminClient } from "@/lib/supabase/admin";

export default async function ShopPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations("home");

  const supabase = createAdminClient();
  const { data: products, error } = await supabase
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching products:", error);
  }

  return (
    <main className="flex-1 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="font-serif text-4xl text-marron mb-8 text-center">
          {t("featured_products")}
        </h1>

        {products && products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} locale={locale} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-xl text-marron/60 mb-4">
              Nessun prodotto disponibile al momento.
            </p>
            <p className="text-sm text-marron/40">
              I prodotti verranno aggiunti presto!
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
