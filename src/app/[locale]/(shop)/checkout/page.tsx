"use client";

import { useState } from "react";
import { useCartStore } from "@/store/cart";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardContent } from "@/components/ui/Card";
import { Link } from "@/i18n/routing";
import { ChevronLeft, ChevronRight, MapPin, Truck, CreditCard, Check } from "lucide-react";

type CheckoutStep = "address" | "shipping" | "payment" | "confirmation";

interface AddressForm {
  firstName: string;
  lastName: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
  vatNumber: string;
  email: string;
}

export default function CheckoutPage() {
  const [step, setStep] = useState<CheckoutStep>("address");
  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [address, setAddress] = useState<AddressForm>({
    firstName: "",
    lastName: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "IT",
    phone: "",
    vatNumber: "",
    email: "",
  });

  const items = useCartStore((state) => state.items);
  const getSubtotal = useCartStore((state) => state.getSubtotal);
  const clearCart = useCartStore((state) => state.clearCart);

  const subtotal = getSubtotal();
  const shipping = subtotal > 50 ? 0 : 6.9;
  const total = subtotal + shipping;

  const steps = [
    { id: "address" as CheckoutStep, label: "Indirizzo", icon: MapPin },
    { id: "shipping" as CheckoutStep, label: "Spedizione", icon: Truck },
    { id: "payment" as CheckoutStep, label: "Pagamento", icon: CreditCard },
  ];

  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep("shipping");
  };

  const handleShippingSubmit = () => {
    setStep("payment");
  };

  const handlePaymentSubmit = () => {
    // TODO: Integrar Stripe aquí
    setStep("confirmation");
    clearCart();
  };

  if (items.length === 0 && step !== "confirmation") {
    return (
      <main className="flex-1 py-16 px-4">
        <div className="max-w-xl mx-auto text-center">
          <h1 className="font-serif text-3xl text-marron mb-4">
            Carrello vuoto
          </h1>
          <p className="text-marron/60 mb-8">
            Aggiungi dei prodotti al carrello per procedere al checkout.
          </p>
          <Link href="/shop">
            <Button>Continua lo shopping</Button>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Steps */}
        {step !== "confirmation" && (
          <div className="flex items-center justify-center mb-12">
            {steps.map((s, index) => {
              const Icon = s.icon;
              const isActive = steps.findIndex((st) => st.id === step) >= index;
              const isCurrent = steps.findIndex((st) => st.id === step) === index;

              return (
                <div key={s.id} className="flex items-center">
                  <div
                    className={`flex items-center gap-2 px-4 py-2 rounded-sm ${
                      isActive
                        ? isCurrent
                          ? "bg-rosa text-white"
                          : "bg-salvia text-white"
                        : "bg-beige text-marron/40"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-sm font-medium hidden sm:inline">
                      {s.label}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <ChevronRight className="w-4 h-4 text-marron/30 mx-2" />
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2">
            {step === "address" && (
              <form onSubmit={handleAddressSubmit} className="space-y-6">
                <h2 className="font-serif text-2xl text-marron mb-6">
                  Indirizzo di spedizione
                </h2>

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Nome"
                    value={address.firstName}
                    onChange={(e) =>
                      setAddress({ ...address, firstName: e.target.value })
                    }
                    required
                  />
                  <Input
                    label="Cognome"
                    value={address.lastName}
                    onChange={(e) =>
                      setAddress({ ...address, lastName: e.target.value })
                    }
                    required
                  />
                </div>

                <Input
                  label="Email"
                  type="email"
                  value={address.email}
                  onChange={(e) =>
                    setAddress({ ...address, email: e.target.value })
                  }
                  required
                />

                <Input
                  label="Indirizzo"
                  value={address.addressLine1}
                  onChange={(e) =>
                    setAddress({ ...address, addressLine1: e.target.value })
                  }
                  required
                />

                <Input
                  label="Indirizzo (riga 2)"
                  value={address.addressLine2}
                  onChange={(e) =>
                    setAddress({ ...address, addressLine2: e.target.value })
                  }
                />

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Città"
                    value={address.city}
                    onChange={(e) =>
                      setAddress({ ...address, city: e.target.value })
                    }
                    required
                  />
                  <Input
                    label="Provincia"
                    value={address.state}
                    onChange={(e) =>
                      setAddress({ ...address, state: e.target.value })
                    }
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="CAP"
                    value={address.postalCode}
                    onChange={(e) =>
                      setAddress({ ...address, postalCode: e.target.value })
                    }
                    required
                  />
                  <div>
                    <label className="block text-sm font-medium text-marron mb-1">
                      Paese
                    </label>
                    <select
                      value={address.country}
                      onChange={(e) =>
                        setAddress({ ...address, country: e.target.value })
                      }
                      className="flex w-full rounded-sm border border-greige bg-white px-3 py-2 text-sm text-marron focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-marron/50"
                    >
                      <option value="IT">Italia</option>
                      <option value="FR">Francia</option>
                      <option value="DE">Germania</option>
                      <option value="ES">Spagna</option>
                      <option value="CH">Svizzera</option>
                    </select>
                  </div>
                </div>

                <Input
                  label="Telefono"
                  type="tel"
                  value={address.phone}
                  onChange={(e) =>
                    setAddress({ ...address, phone: e.target.value })
                  }
                />

                <Input
                  label="Partita IVA (opzionale)"
                  value={address.vatNumber}
                  onChange={(e) =>
                    setAddress({ ...address, vatNumber: e.target.value })
                  }
                />

                <div className="flex items-center gap-2 py-4">
                  <input
                    type="checkbox"
                    id="sameAsShipping"
                    checked={sameAsShipping}
                    onChange={(e) => setSameAsShipping(e.target.checked)}
                    className="rounded border-greige text-rosa focus:ring-rosa"
                  />
                  <label htmlFor="sameAsShipping" className="text-sm text-marron/80">
                    L&apos;indirizzo di fatturazione è uguale a quello di spedizione
                  </label>
                </div>

                <Button type="submit" size="lg" className="w-full md:w-auto">
                  Continua
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </form>
            )}

            {step === "shipping" && (
              <div className="space-y-6">
                <h2 className="font-serif text-2xl text-marron mb-6">
                  Metodo di spedizione
                </h2>

                <div className="space-y-3">
                  <div
                    className="border-2 border-rosa rounded-sm p-4 cursor-pointer bg-white"
                    onClick={handleShippingSubmit}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-marron">Standard</p>
                        <p className="text-sm text-marron/60">
                          Consegna in 3-5 giorni lavorativi
                        </p>
                      </div>
                      <span className="font-semibold text-marron">
                        {shipping === 0 ? "Gratis" : `€${shipping.toFixed(2)}`}
                      </span>
                    </div>
                  </div>

                  <div
                    className="border border-greige rounded-sm p-4 cursor-pointer bg-white hover:border-rosa transition-colors"
                    onClick={handleShippingSubmit}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-marron">Express</p>
                        <p className="text-sm text-marron/60">
                          Consegna in 1-2 giorni lavorativi
                        </p>
                      </div>
                      <span className="font-semibold text-marron">€12.90</span>
                    </div>
                  </div>
                </div>

                <Button
                  variant="ghost"
                  onClick={() => setStep("address")}
                  className="mt-4"
                >
                  <ChevronLeft className="w-4 h-4 mr-2" />
                  Torna indietro
                </Button>
              </div>
            )}

            {step === "payment" && (
              <div className="space-y-6">
                <h2 className="font-serif text-2xl text-marron mb-6">
                  Pagamento
                </h2>

                <div className="bg-beige/50 border border-greige rounded-sm p-6 text-center">
                  <CreditCard className="w-12 h-12 text-marron/40 mx-auto mb-4" />
                  <p className="text-marron mb-2">
                    Il pagamento verrà gestito tramite Stripe
                  </p>
                  <p className="text-sm text-marron/60">
                    (Configurazione Stripe in corso)
                  </p>
                </div>

                <div className="flex items-start gap-2 py-4">
                  <input
                    type="checkbox"
                    id="terms"
                    className="mt-1 rounded border-greige text-rosa focus:ring-rosa"
                    required
                  />
                  <label htmlFor="terms" className="text-sm text-marron/80">
                    Accetto i Termini e Condizioni e la Privacy Policy
                  </label>
                </div>

                <div className="flex gap-4">
                  <Button
                    variant="ghost"
                    onClick={() => setStep("shipping")}
                  >
                    <ChevronLeft className="w-4 h-4 mr-2" />
                    Torna indietro
                  </Button>
                  <Button
                    size="lg"
                    onClick={handlePaymentSubmit}
                    className="flex-1 md:flex-none"
                  >
                    Conferma ordine
                  </Button>
                </div>
              </div>
            )}

            {step === "confirmation" && (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-oliva rounded-full flex items-center justify-center mx-auto mb-6">
                  <Check className="w-8 h-8 text-white" />
                </div>
                <h2 className="font-serif text-3xl text-marron mb-4">
                  Ordine confermato!
                </h2>
                <p className="text-marron/60 mb-8">
                  Grazie per il tuo acquisto. Riceverai un&apos;email di conferma a breve.
                </p>
                <Link href="/shop">
                  <Button>Continua lo shopping</Button>
                </Link>
              </div>
            )}
          </div>

          {/* Summary sidebar */}
          {step !== "confirmation" && (
            <div className="lg:col-span-1">
              <Card className="sticky top-24">
                <CardContent className="p-6 space-y-4">
                  <h3 className="font-serif text-xl text-marron">
                    Riepilogo ordine
                  </h3>

                  <div className="space-y-3">
                    {items.map((item) => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span className="text-marron/80">
                          {item.name} x{item.quantity}
                        </span>
                        <span className="text-marron">
                          €{(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-greige pt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-marron/60">Subtotale</span>
                      <span className="text-marron">€{subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-marron/60">Spedizione</span>
                      <span className="text-marron">
                        {shipping === 0 ? "Gratis" : `€${shipping.toFixed(2)}`}
                      </span>
                    </div>
                    <div className="flex justify-between font-semibold text-lg pt-2 border-t border-greige">
                      <span className="text-marron">Totale</span>
                      <span className="text-marron">€{total.toFixed(2)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
