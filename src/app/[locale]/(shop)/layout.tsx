import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/routing";

export default async function ShopLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations("nav");

  return (
    <>
      <header className="sticky top-0 z-50 bg-crema/90 backdrop-blur-sm border-b border-greige">
        <nav className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="font-serif text-2xl text-marron">
            Benedicta Design
          </Link>

          <div className="flex items-center gap-6">
            <Link href="/shop" className="text-marron hover:text-rosa transition-colors">
              {t("shop")}
            </Link>
            <Link href="/cart" className="text-marron hover:text-rosa transition-colors">
              {t("cart")}
            </Link>
            <Link href="/account" className="text-marron hover:text-rosa transition-colors">
              {t("account")}
            </Link>
            <div className="flex gap-2 text-sm">
              <Link
                href="/"
                locale="it"
                className={locale === "it" ? "font-bold text-rosa" : "text-marron/60"}
              >
                IT
              </Link>
              <span className="text-greige">|</span>
              <Link
                href="/"
                locale="en"
                className={locale === "en" ? "font-bold text-rosa" : "text-marron/60"}
              >
                EN
              </Link>
            </div>
          </div>
        </nav>
      </header>

      {children}

      <footer className="bg-marron text-crema py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="font-serif text-xl mb-4">Benedicta Design</p>
          <p className="text-sm opacity-80">
            © {new Date().getFullYear()} Benedicta Design. Tutti i diritti riservati.
          </p>
        </div>
      </footer>
    </>
  );
}
