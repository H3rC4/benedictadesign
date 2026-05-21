import { getTranslations } from "next-intl/server";

export default async function HomePage() {
  const t = await getTranslations("home");

  return (
    <main className="flex-1">
      {/* Hero Section */}
      <section className="relative min-h-[70vh] flex items-center justify-center bg-crema">
        <div className="text-center px-4">
          <h1 className="font-serif text-5xl md:text-7xl text-marron mb-4">
            {t("hero_title")}
          </h1>
          <p className="text-xl md:text-2xl text-oliva mb-8">
            {t("hero_subtitle")}
          </p>
          <a
            href="/it/shop"
            className="inline-block px-8 py-3 bg-rosa text-white rounded-sm hover:bg-marron transition-colors duration-200"
          >
            {t("cta_shop")}
          </a>
        </div>
      </section>

      {/* Placeholder para contenido futuro */}
      <section className="py-16 px-4 max-w-7xl mx-auto">
        <h2 className="font-serif text-3xl text-marron mb-8 text-center">
          {t("featured_products")}
        </h2>
        <p className="text-center text-oliva">
          I prodotti in evidenza verranno caricati qui.
        </p>
      </section>
    </main>
  );
}
