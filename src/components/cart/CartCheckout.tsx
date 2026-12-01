"use client";


import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { LoaderCircle, ShoppingCart } from "lucide-react";
import { EmptyState } from "@/components/store/StoreUI";
import { ApiError } from "@/lib/api";
import type { Coordinates } from "@/lib/buyer-location";
import {
  MAX_CART_QUANTITY,
  MAX_RENTAL_DAYS,
  canCheckout,
  canSwitchMode,
  cartErrorMessage,
  checkoutProblem,
  groupByStore,
  needsLocation,
  paymentOptionsFor,
  quantityOf,
  resolvePayment,
  summarizeCart,
  type CartMode,
} from "@/lib/cart-checkout";
import { toDateInput } from "@/lib/rental";
import { useNavbarData } from "@/lib/use-navbar-data";
import { useShippingRates } from "@/lib/use-shipping-rates";
import {
  MAX_CHECKOUT_ITEMS,
  cartService,
  priceChangesOf,
  type CheckoutResult,
  type PriceChange,
} from "@/services/cart.service";
import { shippingChangesOf, type ShippingChange } from "@/services/shipping.service";
import {
  PAYMENT_METHODS,
  type CheckoutPaymentMethod,
  type ShippingMethod,
} from "@/services/transaction.service";
import type { ApiCartItem } from "@/types/navbar-api";
import CartItemRow, { CartStoreSection } from "./CartItemRow";
import { LocationNotice, PriceChangeNotice, ShippingChangeNotice } from "./CartNotices";
import CheckoutSuccess from "./CheckoutSuccess";
import { CostSummary, PaymentMethodField } from "./CheckoutSummary";
import ShippingSection from "./ShippingSection";

type CartCheckoutProps = {
  items: ApiCartItem[];
  buyerLocation: Coordinates | null;
  preselected?: string[];
};

export default function CartCheckout({ items, buyerLocation, preselected }: CartCheckoutProps) {
  const router = useRouter();
  const { removeCartItem, refresh: refreshNavbar } = useNavbarData();
  const today = toDateInput(new Date());

  // ---- State: daftar barang ----
  const [selected, setSelected] = useState<Set<string>>(() => {
    const available = items.filter(canCheckout).map((item) => item.cart_item_id);
    const only = available.filter((id) => preselected?.includes(id));
    return new Set(only.length > 0 ? only : available);
  });
  const [startDates, setStartDates] = useState<Record<string, string>>({});
  const [updatedItems, setUpdatedItems] = useState<Record<string, ApiCartItem>>({});
  const [removed, setRemoved] = useState<Set<string>>(new Set());
  const [pendingId, setPendingId] = useState<string | null>(null);

  // ---- State: pengiriman & pembayaran ----
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>("COURIER");
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<CheckoutPaymentMethod>(PAYMENT_METHODS[0].value);

  // ---- State: hasil submit ----
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [priceChanges, setPriceChanges] = useState<PriceChange[] | null>(null);
  const [shippingChanges, setShippingChanges] = useState<ShippingChange[] | null>(null);
  const [result, setResult] = useState<CheckoutResult | null>(null);

  // ---- Nilai turunan (dihitung ulang setiap render, tidak disimpan di state) ----
  const visible = items
    .filter((item) => !removed.has(item.cart_item_id))
    .map((item) => {
      const updated = updatedItems[item.cart_item_id];
      return updated ? { ...updated, rental_reach: item.rental_reach } : item;
    });
  const startOf = (item: ApiCartItem) => startDates[item.cart_item_id] ?? today;
  const checkoutable = visible.filter(canCheckout);
  const chosen = checkoutable.filter((item) => selected.has(item.cart_item_id));
  const purchases = chosen.filter((item) => item.mode === "beli");
  const hasRentals = chosen.length > purchases.length;
  const byCourier = purchases.length > 0 && shippingMethod === "COURIER";

  // Hook dipanggil sebelum `return` mana pun (aturan hooks React)
  const shipping = useShippingRates({
    enabled: byCourier,
    items: purchases.map((item) => ({ cart_item_id: item.cart_item_id, quantity: quantityOf(item) })),
    postalCode,
    buyerLocation,
  });

  const summary = summarizeCart(chosen, byCourier ? shipping.total : 0);
  const paymentOptions = paymentOptionsFor({
    byCourier,
    hasRentals,
    codAvailable: byCourier && !hasRentals && shipping.allCod,
  });
  const payment = resolvePayment(paymentOptions, paymentMethod);

  if (result) return <CheckoutSuccess result={result} />;

  if (visible.length === 0) {
    return (
      <EmptyState
        icon={ShoppingCart}
        title="Keranjangmu masih kosong"
        description="Tambahkan kamera dari halaman produk untuk menyewa atau membeli beberapa sekaligus."
        action={
          <Link
            href="/catalog"
            className="inline-flex h-10 items-center rounded-xl bg-black px-4 text-sm font-medium text-white hover:bg-gray-800"
          >
            Jelajahi katalog
          </Link>
        }
      />
    );
  }

  // ---- Aksi pada daftar barang ----
  const toggle = (id: string) =>
    setSelected((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const allSelected = chosen.length === checkoutable.length;
  const toggleAll = () =>
    setSelected(allSelected ? new Set() : new Set(checkoutable.map((item) => item.cart_item_id)));

  // Jalankan satu aksi untuk satu barang: tandai sibuk, tampilkan error kalau gagal
  const runItemAction = async (item: ApiCartItem, action: () => Promise<void>, fallbackError: string) => {
    setError(null);
    setPendingId(item.cart_item_id);
    try {
      await action();
    } catch (err) {
      setError(cartErrorMessage(err, fallbackError));
    } finally {
      setPendingId(null);
    }
  };

  const handleRemove = (item: ApiCartItem) =>
    runItemAction(
      item,
      async () => {
        await removeCartItem(item.cart_item_id);
        setRemoved((previous) => new Set(previous).add(item.cart_item_id));
        router.refresh();
      },
      "Gagal menghapus dari keranjang."
    );

  const updateItem = (
    item: ApiCartItem,
    data: { mode?: CartMode; rental_days?: number; quantity?: number },
    fallbackError: string
  ) =>
    runItemAction(
      item,
      async () => {
        const updated = await cartService.updateItem(item.cart_item_id, data);
        setUpdatedItems((previous) => ({ ...previous, [item.cart_item_id]: updated }));
        void refreshNavbar();
      },
      fallbackError
    );

  const handleDaysChange = (item: ApiCartItem, days: number) => {
    if (days < 1 || days > MAX_RENTAL_DAYS) return;
    void updateItem(item, { rental_days: days }, "Gagal mengubah lama sewa.");
  };

  const handleQuantityChange = (item: ApiCartItem, quantity: number) => {
    if (quantity < 1 || quantity > MAX_CART_QUANTITY) return;
    void updateItem(item, { quantity }, "Gagal mengubah jumlah.");
  };

  const handleModeChange = (item: ApiCartItem, mode: CartMode) => {
    if (mode === item.mode) return;
    void updateItem(item, { mode }, "Gagal mengubah pilihan sewa/beli.");
  };

  // ---- Submit ----
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setPriceChanges(null);
    setShippingChanges(null);

    const problem = checkoutProblem({
      chosen,
      maxItems: MAX_CHECKOUT_ITEMS,
      today,
      startOf,
      courier: byCourier
        ? {
            address,
            validPostalCode: shipping.validPostalCode,
            allCouriersChosen: shipping.allChosen,
            ratesLoading: shipping.loading,
          }
        : null,
    });
    if (problem) {
      setError(problem);
      return;
    }

    let redirecting = false;
    setIsSubmitting(true);
    try {
      const checkout = await cartService.checkout({
        items: chosen.map((item) => ({
          cart_item_id: item.cart_item_id,
          expected_price: item.price,
          ...(item.mode === "sewa" && { tanggal_mulai: startOf(item) }),
        })),
        payment_method: payment,
        ...(purchases.length > 0 && { shipping_method: shippingMethod }),
        ...(byCourier && {
          shipping_address: address.trim(),
          shipping_postal_code: postalCode,
          couriers: shipping.toCheckoutCouriers(),
        }),
        // Sewa: cek jangkauan. Kurir: jarak untuk ongkir (harus sama dengan saat cek ongkir)
        ...((hasRentals || byCourier) && buyerLocation && { buyer_location: buyerLocation }),
      });
      if (checkout.payment?.invoice_url) {
        redirecting = true;
        window.location.assign(checkout.payment.invoice_url); // halaman bayar Xendit
        return;
      }
      setResult(checkout);
      window.scrollTo({ top: 0, behavior: "smooth" });
      router.refresh();
      void refreshNavbar();
    } catch (err) {
      const newPrices = priceChangesOf(err);
      const newShipping = shippingChangesOf(err);
      if (newPrices) {
        setPriceChanges(newPrices);
        setUpdatedItems({});
        router.refresh();
      } else if (newShipping) {
        setShippingChanges(newShipping);
        shipping.reload();
      } else {
        setError(err instanceof ApiError ? err.message : "Checkout gagal.");
      }
    } finally {
      if (!redirecting) setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
      {/* Daftar barang */}
      <div className="space-y-4">
        {checkoutable.length > 0 && (
          <label className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-5 py-3 text-sm font-medium text-gray-900">
            <input type="checkbox" checked={allSelected} onChange={toggleAll} className="h-4 w-4 accent-black" />
            Pilih semua ({checkoutable.length})
          </label>
        )}

        {groupByStore(visible).map((group) => (
          <CartStoreSection key={group[0].product.owner.user_id} items={group}>
            {group.map((item) => (
              <CartItemRow
                key={item.cart_item_id}
                item={item}
                selected={selected.has(item.cart_item_id)}
                busy={pendingId === item.cart_item_id}
                canSwitchTo={(mode) => canSwitchMode(item, mode, visible)}
                startDate={startOf(item)}
                today={today}
                onToggle={() => toggle(item.cart_item_id)}
                onRemove={() => handleRemove(item)}
                onModeChange={(mode) => handleModeChange(item, mode)}
                onDaysChange={(days) => handleDaysChange(item, days)}
                onQuantityChange={(quantity) => handleQuantityChange(item, quantity)}
                onStartDateChange={(date) =>
                  setStartDates((previous) => ({ ...previous, [item.cart_item_id]: date }))
                }
              />
            ))}
          </CartStoreSection>
        ))}
      </div>

      {/* Ringkasan, pengiriman & pembayaran */}
      <aside className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5 lg:sticky lg:top-24">
        <h2 className="font-semibold text-gray-900">Ringkasan</h2>
        <CostSummary
          summary={summary}
          shipping={
            byCourier ? { packageCount: shipping.packages.length, ready: shipping.allChosen } : null
          }
        />

        {purchases.length > 0 && (
          <ShippingSection
            method={shippingMethod}
            onMethodChange={setShippingMethod}
            address={address}
            onAddressChange={setAddress}
            postalCode={postalCode}
            onPostalCodeChange={setPostalCode}
            shipping={shipping}
          />
        )}

        <PaymentMethodField
          options={paymentOptions}
          value={payment}
          onChange={setPaymentMethod}
          total={summary.total}
        />

        {chosen.some(needsLocation) && <LocationNotice />}
        {priceChanges && <PriceChangeNotice changes={priceChanges} />}
        {shippingChanges && <ShippingChangeNotice changes={shippingChanges} />}
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting || chosen.length === 0 || pendingId !== null}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-black py-3 font-medium text-white transition-colors hover:bg-gray-800 disabled:opacity-60"
        >
          {isSubmitting && <LoaderCircle className="h-4 w-4 animate-spin" />}
          Checkout ({chosen.length})
        </button>
        <p className="text-xs text-gray-500">
          Semua pesanan dibuat sekaligus. Kalau salah satu barang sudah tidak tersedia, tidak ada
          pesanan yang dibuat dan keranjangmu tetap utuh.
        </p>
      </aside>
    </form>
  );
}
