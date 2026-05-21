# Benedicta Design — E-commerce

> E-commerce di decorazioni per matrimoni ed eventi. Prodotti fisici, digitali e personalizzati.

## 🚀 Stato Attuale

**Fase completate:**
- ✅ Fase 1: Fondamenti (Next.js + Supabase + i18n + Design System)
- ✅ Fase 2: Catalogo Pubblico (Shop + Product page)
- ✅ Fase 3: Carrello & Checkout (Carrello, Checkout 3 passi)
- ⏳ Fase 4: Auth & Cuenta Cliente (in attesa)
- ⏳ Fase 5: Admin Dashboard (in attesa)
- ⏳ Fase 6: Stripe & Email (in attesa)

## 📁 Struttura del Progetto

```
src/
├── app/[locale]/              # Routing con i18n (it/en)
│   ├── (shop)/                # Layout negozio
│   │   ├── page.tsx           # Home
│   │   ├── shop/
│   │   │   └── page.tsx       # Pagina shop
│   │   ├── shop/[slug]/
│   │   │   └── page.tsx       # Pagina prodotto
│   │   ├── cart/
│   │   │   └── page.tsx       # Carrello
│   │   └── checkout/
│   │       └── page.tsx       # Checkout (3 passi)
│   ├── (admin)/               # Layout admin (protetto)
│   ├── (account)/             # Layout account cliente
│   └── (legal)/               # Pagine legali
├── components/
│   ├── ui/                    # Design System
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Badge.tsx
│   │   └── Input.tsx
│   └── domain/                # Componenti business
│       ├── ProductCard.tsx
│       ├── AddToCartButton.tsx
│       ├── CartButton.tsx
│       └── CartDrawer.tsx
├── store/
│   └── cart.ts                # Zustand store carrello
├── i18n/
│   ├── routing.ts             # Configurazione next-intl
│   └── request.ts             # Middleware i18n
├── lib/
│   ├── supabase/
│   │   ├── client.ts          # Cliente Supabase browser
│   │   └── admin.ts           # Cliente Supabase server
│   └── utils.ts               # Utilità (cn, ecc.)
├── messages/
│   ├── it.json                # Traduzioni italiano
│   └── en.json                # Traduzioni inglese
└── middleware.ts              # Middleware Next.js + i18n

supabase/
└── schema.sql                 # Schema completo PostgreSQL
```

## 🎨 Design System

### Palette Colori (Brand Benedicta)

| Nome | HEX | Uso |
|------|-----|-----|
| Salvia | `#A8B2A1` | Verde salvia — accento naturale |
| Rosa | `#D8B7B0` | Rosa empolvado — primario, CTA |
| Crema | `#F4EEE6` | Crema caldo — sfondo principale |
| Beige | `#DCCFC2` | Beige sabbia — neutro, card |
| Marrone | `#8B7D75` | Marrone grigiastro — testo |
| Oliva | `#7D8775` | Verde oliva — accento secondario |
| Gold | `#C9A96E` | Foil dorato — highlight, badge |

### Tipografia

- **Serif:** Cormorant Garamond (titoli, logo)
- **Sans:** Inter (body, UI)

## 🔧 Tecnologie

| Tecnologia | Versione | Scopo |
|-----------|----------|-------|
| Next.js | 16.2.6 | Framework React |
| React | 19.2.4 | UI Library |
| TypeScript | 5.x | Tipizzazione |
| Tailwind CSS | 4.x | Styling |
| next-intl | 4.x | Internazionalizzazione |
| Supabase | 2.x | Database + Auth + Storage |
| Zustand | 4.x | State management |
| Stripe | 22.x | Pagamenti (da configurare) |
| Resend | 6.x | Email (da configurare) |

## 🌍 Routing i18n

| Locale | Default | URL |
|--------|---------|-----|
| Italiano | ✅ Sì | `/` o `/it/...` |
| Inglese | | `/en/...` |

## 🛒 Carrello

- **Stato:** Zustand + localStorage (persiste tra sessioni)
- **Feature:** Aggiungi, rimuovi, aggiorna quantità, subtotale
- **Drawer:** Slide laterale con anteprima carrello
- **Pagina:** `/cart` con tabella completa

## 💳 Checkout

**3 Passi:**
1. **Indirizzo** — Form spedizione/fatturazione
2. **Spedizione** — Selezione metodo (Standard/Express)
3. **Pagamento** — Stripe (placeholder, da integrare)

## 🔐 Auth (da configurare)

Provider OAuth configurati in Supabase:
- Google
- Microsoft

## 🗄️ Database

**Supabase PostgreSQL** con tabelle:
- customers, customer_addresses
- product_categories, products, product_images
- inventory, shipping_zones, shipping_rates
- coupons, carts, cart_items
- orders, order_items, order_status_history
- payments, digital_downloads, download_consents
- reviews, processed_webhook_events

## 📋 Variabili d'Ambiente

Copia `.env.example` in `.env.local` e completa:

```bash
# Supabase (già configurato)
NEXT_PUBLIC_SUPABASE_URL=https://dppbsnzwbgqkeykstypl.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...

# Stripe (da configurare)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Email (da configurare)
RESEND_API_KEY=re_...
```

## 🚀 Deploy su Vercel

### Passaggi

1. **Push su GitHub**
   ```bash
   git push origin main
   git push origin dev
   ```

2. **Crea progetto Vercel**
   - Vai su [vercel.com](https://vercel.com)
   - Login con GitHub
   - "Add New Project" → seleziona `benedesign`

3. **Configura Environment Variables**
   Nella sezione "Environment Variables" aggiungi:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://dppbsnzwbgqkeykstypl.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

4. **Deploy**
   - Clicca "Deploy"
   - Vercel compilerà il progetto automaticamente
   - Al termine avrai un URL tipo `https://benedesign.vercel.app`

### Domini

- **Sviluppo:** `http://localhost:3000`
- **Produzione:** `https://benedesign.vercel.app` (o tuo dominio custom)

## 📦 Script Disponibili

```bash
npm run dev      # Avvia server di sviluppo
npm run build    # Build produzione
npm run start    # Avvia build produzione
npm run lint     # Esegui linting
```

## 📝 Prossimi Passi (Domani)

1. **Deploy su Vercel** — Verificare funzionamento
2. **Auth** — Implementare login/registro con Google/Microsoft
3. **Stripe** — Creare account e integrare pagamenti
4. **Admin Dashboard** — CRUD prodotti, ordini, clienti, recensioni
5. **Email** — Configurare Resend per email transazionali
6. **Storage** — Caricare immagini prodotti su Supabase Storage

## 🆘 Supporto

Per problemi o domande, consulta:
- [Next.js Docs](https://nextjs.org/docs)
- [Supabase Docs](https://supabase.com/docs)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [next-intl Docs](https://next-intl.dev)
