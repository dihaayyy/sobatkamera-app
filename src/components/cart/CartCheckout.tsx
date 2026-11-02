"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  Camera,
  CheckCircle2,
  LoaderCircle,
  LocateFixed,
  MapPinOff,
  Minus,
  Plus,
  ShoppingCart,
  Store,
  Trash2,
} from "lucide-react";
import { EmptyState } from "@/components/store/StoreUI";
import { useNavbarData } from "@/lib/use-navbar-data";
import { ApiError } from "@/lib/api";
import { formatDistance, type Coordinates } from "@/lib/buyer-location";
import { formatDate, formatDateTime, formatRupiah } from "@/lib/format";
import { orderCode } from "@/lib/navbar-mappers";
import { DEPOSIT_RATE, addDays, depositFor, toDateInput } from "@/lib/rental";
import { useBuyerLocation } from "@/lib/use-buyer-location";
import {
  MAX_CHECKOUT_ITEMS,
  cartService,
  priceChangesOf,
  type CheckoutResult,
  type PriceChange,
} from "@/services/cart.service";
import { PAYMENT_METHODS, type PaymentMethod } from "@/services/transaction.service";
import type { ApiCartItem } from "@/types/navbar-api";

const MAX_RENTAL_DAYS = 90;

const inputClass =
  "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-gray-900";

const storeNameOf = (item: ApiCartItem) =>
  item.product.owner.store?.nama_toko ?? item.product.owner.name;

const isOutOfRange = (item: ApiCartItem) =>
  item.mode === "sewa" && item.rental_reach?.dalam_jangkauan_sewa === false;

const needsLocation = (item: ApiCartItem) =>
  item.mode === "sewa" &&
  item.rental_reach !== null &&
  item.rental_reach.dalam_jangkauan_sewa === null;

const canCheckout = (item: ApiCartItem) => item.is_available && !isOutOfRange(item);

function LocationNotice() {
  const { enable, isLocating, error } = useBuyerLocation();

  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
      <p>Beberapa toko hanya melayani sewa dalam radius tertentu. Bagikan lokasimu dulu.</p>
      <button
        type="button"
        onClick={enable}
        disabled={isLocating}
        className="mt-1.5 inline-flex items-center gap-1 font-medium text-amber-900 underline underline-offset-2 disabled:opacity-60"
      >
        {isLocating ? (
          <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <LocateFixed className="h-3.5 w-3.5" />
        )}
        Gunakan lokasiku
      </button>
      {error && <p className="mt-1 text-red-600">{error}</p>}
    </div>
  );
}

function PriceChangeNotice({ changes }: { changes: PriceChange[] }) {
  return (
    <div role="alert" className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
      <p className="font-medium">Harga berubah sejak keranjang dibuka:</p>
      <ul className="mt-1 space-y-0.5">
        {changes.map((change) => {
          const unit = change.mode === "sewa" ? "/hari" : "";
          return (
            <li key={change.cart_item_id}>
              {change.nama_kamera}:{" "}
              <span className="line-through">{formatRupiah(change.old_price)}{unit}</span>{" "}
              → <span className="font-semibold">{formatRupiah(change.new_price)}{unit}</span>
            </li>
          );
        })}
      </ul>
      <p className="mt-1">Ringkasan sudah memakai harga terbaru. Periksa lagi, lalu checkout.</p>
    </div>
  );
}

function groupByStore(items: ApiCartItem[]) {
  const groups = new Map<string, ApiCartItem[]>();
  for (const item of items) {
    const key = item.product.owner.user_id;
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return [...groups.values()];
}

function CheckoutSuccess({ result }: { result: CheckoutResult }) {
  const orders = [
    ...result.rentals.map((rental) => ({
      id: rental.rental_transaction_id,
      href: `/orders/sewa/${rental.rental_transaction_id}`,
      label: "Sewa",
      deadline: rental.payment_deadline,
    })),
    ...result.sales.map((sale) => ({
      id: sale.sale_transaction_id,
      href: `/orders/beli/${sale.sale_transaction_id}`,
      label: "Beli",
      deadline: sale.payment_deadline,
    })),
  ];
  const deadline = orders[0]?.deadline;

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-gray-200 bg-white p-6 text-center">
      <CheckCircle2 className="mx-auto h-12 w-12 text-green-600" />
      <h2 className="mt-3 text-xl font-bold text-gray-900">Checkout berhasil!</h2>
      <p className="mt-1 text-sm text-gray-600">
        {orders.length} pesanan dibuat dengan total tagihan{" "}
        <span className="font-semibold text-gray-900">{formatRupiah(result.total_due)}</span>
        {result.rentals.length > 0 && " (sudah termasuk deposit sewa)"}.
      </p>
      <p className="mt-3 rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-700">
        {deadline
          ? `Selesaikan pembayaran sebelum ${formatDateTime(deadline)} agar pesanan tidak dibatalkan otomatis.`
          : "Pembayaran dilakukan saat serah terima. Tunggu konfirmasi dari toko."}
      </p>

      <ul className="mt-5 divide-y divide-gray-100 rounded-xl border border-gray-200 text-left text-sm">
        {orders.map((order) => (
          <li key={order.id}>
            <Link
              href={order.href}
              className="flex items-center justify-between px-4 py-2.5 hover:bg-gray-50"
            >
              <span className="font-medium text-gray-900">{orderCode(order.id)}</span>
              <span className="text-gray-500">{order.label} · Lihat detail</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link
          href={result.rentals.length > 0 ? "/orders" : "/orders?type=beli"}
          className="inline-flex h-10 items-center rounded-xl bg-black px-4 text-sm font-medium text-white hover:bg-gray-800"
        >
          Lihat Pesanan Saya
        </Link>
        <Link
          href="/catalog"
          className="inline-flex h-10 items-center rounded-xl border border-gray-900 px-4 text-sm font-medium text-gray-900 hover:bg-gray-100"
        >
          Lanjut belanja
        </Link>
      </div>
    </div>
  );
}

type CartCheckoutProps = {
  items: ApiCartItem[];
  buyerLocation: Coordinates | null;
};

export default function CartCheckout({ items, buyerLocation }: CartCheckoutProps) {
  const router = useRouter();
  const { removeCartItem, refresh: refreshNavbar } = useNavbarData();
  const today = toDateInput(new Date());

  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(items.filter(canCheckout).map((item) => item.cart_item_id))
  );
  const [startDates, setStartDates] = useState<Record<string, string>>({});
  const [updatedItems, setUpdatedItems] = useState<Record<string, ApiCartItem>>({});
  const [removed, setRemoved] = useState<Set<string>>(new Set());
  const [pendingId, setPendingId] = useState<string | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PAYMENT_METHODS[0].value);
  const [address, setAddress] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [priceChanges, setPriceChanges] = useState<PriceChange[] | null>(null);
  const [result, setResult] = useState<CheckoutResult | null>(null);

  const visible = items
    .filter((item) => !removed.has(item.cart_item_id))
    .map((item) => {
      const updated = updatedItems[item.cart_item_id];
      return updated ? { ...updated, rental_reach: item.rental_reach } : item;
    });
  const startOf = (item: ApiCartItem) => startDates[item.cart_item_id] ?? today;
  const daysOf = (item: ApiCartItem) => item.rental_days ?? 1;

  const canSwitchTo = (item: ApiCartItem, mode: "sewa" | "beli") => {
    const { product } = item;
    const offered =
      product.status === "published" &&
      (mode === "sewa"
        ? Number(product.harga_sewa_per_hari ?? 0) > 0 &&
          product.stok_sewa > 0 &&
          item.rental_reach?.dalam_jangkauan_sewa !== false
        : Number(product.harga_jual ?? 0) > 0 && product.stok_jual > 0);
    const duplicate = visible.some(
      (other) =>
        other.cart_item_id !== item.cart_item_id &&
        other.product.product_id === product.product_id &&
        other.mode === mode
    );
    return offered && !duplicate;
  };

  const chosen = visible.filter((item) => canCheckout(item) && selected.has(item.cart_item_id));
  const availableCount = visible.filter(canCheckout).length;

  const chosenRentals = chosen.filter((item) => item.mode === "sewa");
  const chosenPurchases = chosen.filter((item) => item.mode === "beli");
  const rent = chosenRentals.reduce((sum, item) => sum + item.price * daysOf(item), 0);
  const deposit = chosenRentals.reduce((sum, item) => sum + depositFor(item.price * daysOf(item)), 0);
  const purchase = chosenPurchases.reduce((sum, item) => sum + item.price, 0);
  const summary = {
    rent,
    deposit,
    purchase,
    rentCount: chosenRentals.length,
    purchaseCount: chosenPurchases.length,
    total: rent + deposit + purchase,
  };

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

  const toggle = (id: string) =>
    setSelected((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const allSelected = chosen.length === availableCount;
  const toggleAll = () =>
    setSelected(
      allSelected
        ? new Set()
        : new Set(visible.filter(canCheckout).map((item) => item.cart_item_id))
    );

  const handleRemove = async (item: ApiCartItem) => {
    setError(null);
    setPendingId(item.cart_item_id);
    try {
      await removeCartItem(item.cart_item_id);
      setRemoved((previous) => new Set(previous).add(item.cart_item_id));
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Gagal menghapus dari keranjang.");
    } finally {
      setPendingId(null);
    }
  };

  const updateItem = async (
    item: ApiCartItem,
    data: { mode?: "sewa" | "beli"; rental_days?: number },
    fallbackError: string
  ) => {
    setError(null);
    setPendingId(item.cart_item_id);
    try {
      const updated = await cartService.updateItem(item.cart_item_id, data);
      setUpdatedItems((previous) => ({ ...previous, [item.cart_item_id]: updated }));
      void refreshNavbar();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : fallbackError);
    } finally {
      setPendingId(null);
    }
  };

  const handleDaysChange = (item: ApiCartItem, days: number) => {
    if (days < 1 || days > MAX_RENTAL_DAYS) return;
    void updateItem(item, { rental_days: days }, "Gagal mengubah lama sewa.");
  };

  const handleModeChange = (item: ApiCartItem, mode: "sewa" | "beli") => {
    if (mode === item.mode) return;
    void updateItem(item, { mode }, "Gagal mengubah pilihan sewa/beli.");
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setPriceChanges(null);

    if (chosen.length === 0) {
      setError("Pilih minimal satu barang untuk di-checkout.");
      return;
    }
    if (chosen.length > MAX_CHECKOUT_ITEMS) {
      setError(`Maksimal ${MAX_CHECKOUT_ITEMS} barang per checkout.`);
      return;
    }
    if (chosen.some((item) => item.mode === "sewa" && !startOf(item))) {
      setError("Lengkapi tanggal mulai sewa.");
      return;
    }
    if (chosen.some((item) => item.mode === "sewa" && startOf(item) < today)) {
      setError("Tanggal mulai sewa tidak boleh sebelum hari ini.");
      return;
    }
    if (chosen.some(needsLocation)) {
      setError("Bagikan lokasimu dulu untuk menyewa dari toko yang membatasi jangkauan sewa.");
      return;
    }
    if (summary.purchaseCount > 0 && address.trim().length < 10) {
      setError("Alamat pengiriman minimal 10 karakter.");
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
        payment_method: paymentMethod,
        ...(summary.purchaseCount > 0 && { shipping_address: address.trim() }),
        ...(summary.rentCount > 0 && buyerLocation && { buyer_location: buyerLocation }),
      });
      if (checkout.payment?.invoice_url) {
        redirecting = true;
        window.location.assign(checkout.payment.invoice_url);
        return;
      }
      setResult(checkout);
      window.scrollTo({ top: 0, behavior: "smooth" });
      router.refresh();
      void refreshNavbar();
    } catch (err) {
      const changes = priceChangesOf(err);
      if (changes) {
        setPriceChanges(changes);
        setUpdatedItems({});
        router.refresh();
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
        {availableCount > 0 && (
          <label className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-5 py-3 text-sm font-medium text-gray-900">
            <input
              type="checkbox"
              checked={allSelected}
              onChange={toggleAll}
              className="h-4 w-4 accent-black"
            />
            Pilih semua ({availableCount})
          </label>
        )}

        {groupByStore(visible).map((group) => (
          <section
            key={group[0].product.owner.user_id}
            className="rounded-2xl border border-gray-200 bg-white"
          >
            <h2 className="flex items-center gap-2 border-b border-gray-100 px-5 py-3 text-sm font-semibold text-gray-900">
              <Store className="h-4 w-4 text-gray-400" />
              {group[0].product.owner.store ? (
                <Link
                  href={`/toko/${encodeURIComponent(group[0].product.owner.store.slug)}`}
                  className="hover:underline"
                >
                  {storeNameOf(group[0])}
                </Link>
              ) : (
                storeNameOf(group[0])
              )}
              {group[0].product.owner.store && group[0].product.owner.store.kota !== "-" && (
                <span className="font-normal text-gray-500">
                  · {group[0].product.owner.store.kota}
                </span>
              )}
            </h2>

            <ul className="divide-y divide-gray-100">
              {group.map((item) => {
                const id = item.cart_item_id;
                const isRental = item.mode === "sewa";
                const days = daysOf(item);
                const start = startOf(item);
                const busy = pendingId === id;
                const selectable = canCheckout(item);
                const reach = item.rental_reach;

                return (
                  <li key={id} className="flex gap-3 px-5 py-4">
                    <input
                      type="checkbox"
                      checked={selectable && selected.has(id)}
                      disabled={!selectable}
                      onChange={() => toggle(id)}
                      aria-label={`Pilih ${item.product.nama_kamera}`}
                      className="mt-7 h-4 w-4 shrink-0 accent-black disabled:opacity-40"
                    />
                    <Link
                      href={`/product/${item.product.product_id}`}
                      className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-gray-100 ${
                        selectable ? "" : "opacity-60"
                      }`}
                    >
                      {item.product.gambar ? (
                        <Image
                          src={item.product.gambar}
                          alt={item.product.nama_kamera}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      ) : (
                        <span className="flex h-full items-center justify-center text-gray-300">
                          <Camera className="h-8 w-8" />
                        </span>
                      )}
                    </Link>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/product/${item.product.product_id}`}
                          className="line-clamp-2 font-semibold text-gray-900 hover:underline"
                        >
                          {item.product.nama_kamera}
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleRemove(item)}
                          disabled={busy}
                          aria-label={`Hapus ${item.product.nama_kamera} dari keranjang`}
                          title="Hapus dari keranjang"
                          className="shrink-0 rounded p-1 text-gray-400 transition-colors hover:text-red-600 disabled:opacity-60"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
                        {canSwitchTo(item, isRental ? "beli" : "sewa") ? (
                          <div
                            role="radiogroup"
                            aria-label={`Sewa atau beli ${item.product.nama_kamera}`}
                            className="inline-flex rounded-lg border border-gray-300 p-0.5"
                          >
                            {(["sewa", "beli"] as const).map((option) => {
                              const active = item.mode === option;
                              return (
                                <button
                                  key={option}
                                  type="button"
                                  role="radio"
                                  aria-checked={active}
                                  onClick={() => handleModeChange(item, option)}
                                  disabled={busy}
                                  className={`rounded-md px-2.5 py-0.5 text-xs font-semibold transition-colors disabled:opacity-60 ${
                                    active
                                      ? "bg-black text-white"
                                      : "text-gray-700 hover:bg-gray-100"
                                  }`}
                                >
                                  {option === "sewa" ? "Sewa" : "Beli"}
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <span
                            className={`rounded px-1.5 py-0.5 text-xs font-semibold ${
                              isRental ? "bg-gray-100 text-gray-700" : "bg-black text-white"
                            }`}
                          >
                            {isRental ? "Sewa" : "Beli"}
                          </span>
                        )}
                        <span className="text-gray-600">
                          {formatRupiah(item.price)}
                          {isRental && "/hari"}
                        </span>
                        {!item.is_available && (
                          <span className="rounded bg-red-100 px-1.5 py-0.5 text-xs font-semibold text-red-700">
                            Tidak tersedia
                          </span>
                        )}
                        {item.is_available &&
                          item.price_at_add !== null &&
                          item.price_at_add !== item.price && (
                            <span
                              className={`rounded px-1.5 py-0.5 text-xs font-semibold ${
                                item.price > item.price_at_add
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-green-100 text-green-700"
                              }`}
                            >
                              {item.price > item.price_at_add ? "Naik" : "Turun"} dari{" "}
                              {formatRupiah(item.price_at_add)}
                              {isRental && "/hari"}
                            </span>
                          )}
                      </div>

                      {isOutOfRange(item) && reach && (
                        <p className="mt-2 flex gap-1.5 text-xs text-amber-800">
                          <MapPinOff className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <span>
                            ± {formatDistance(reach.jarak_km ?? 0)} dari lokasimu, di luar
                            jangkauan sewa toko (maks. {reach.radius_km} km).
                            {canSwitchTo(item, "beli") ? " Ganti ke Beli atau hapus." : ""}
                          </span>
                        </p>
                      )}

                      {isRental && selectable && (
                        <div className="mt-3 flex flex-wrap items-end gap-3">
                          <label className="block">
                            <span className="mb-1 block text-xs font-medium text-gray-600">
                              Mulai
                            </span>
                            <input
                              type="date"
                              required
                              min={today}
                              value={start}
                              onChange={(e) =>
                                setStartDates((previous) => ({
                                  ...previous,
                                  [id]: e.target.value,
                                }))
                              }
                              className="rounded-lg border border-gray-300 px-2 py-1.5 text-sm text-gray-900 outline-none focus:border-gray-900"
                            />
                          </label>
                          <div>
                            <span className="mb-1 block text-xs font-medium text-gray-600">
                              Lama sewa
                            </span>
                            <div className="flex items-center rounded-lg border border-gray-300">
                              <button
                                type="button"
                                onClick={() => handleDaysChange(item, days - 1)}
                                disabled={busy || days <= 1}
                                aria-label="Kurangi lama sewa"
                                className="flex h-8 w-8 items-center justify-center text-gray-700 disabled:opacity-40"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="flex w-16 items-center justify-center text-sm font-medium text-gray-900">
                                {busy ? (
                                  <LoaderCircle className="h-4 w-4 animate-spin" />
                                ) : (
                                  `${days} hari`
                                )}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleDaysChange(item, days + 1)}
                                disabled={busy || days >= MAX_RENTAL_DAYS}
                                aria-label="Tambah lama sewa"
                                className="flex h-8 w-8 items-center justify-center text-gray-700 disabled:opacity-40"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                          <p className="pb-1.5 text-xs text-gray-500">
                            {start
                              ? `Dikembalikan ${formatDate(addDays(start, days))}`
                              : "Isi tanggal mulai"}
                          </p>
                        </div>
                      )}
                    </div>

                    <p className="hidden shrink-0 text-right font-semibold text-gray-900 sm:block">
                      {formatRupiah(isRental ? item.price * days : item.price)}
                    </p>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      {/* Ringkasan & pembayaran */}
      <aside className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5 lg:sticky lg:top-24">
        <h2 className="font-semibold text-gray-900">Ringkasan</h2>

        <dl className="space-y-1 text-sm">
          {summary.rentCount > 0 && (
            <>
              <div className="flex justify-between text-gray-600">
                <dt>Biaya sewa ({summary.rentCount} barang)</dt>
                <dd>{formatRupiah(summary.rent)}</dd>
              </div>
              <div className="flex justify-between text-gray-600">
                <dt>Deposit ({DEPOSIT_RATE * 100}%, dikembalikan)</dt>
                <dd>{formatRupiah(summary.deposit)}</dd>
              </div>
            </>
          )}
          {summary.purchaseCount > 0 && (
            <div className="flex justify-between text-gray-600">
              <dt>Harga beli ({summary.purchaseCount} barang)</dt>
              <dd>{formatRupiah(summary.purchase)}</dd>
            </div>
          )}
          <div className="flex justify-between border-t border-gray-200 pt-2 text-base font-bold text-gray-900">
            <dt>Total tagihan</dt>
            <dd>{formatRupiah(summary.total)}</dd>
          </div>
        </dl>

        {summary.purchaseCount > 0 && (
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-900">
              Alamat pengiriman
            </span>
            <textarea
              required
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Nama jalan, nomor rumah, kecamatan, kota, kode pos"
              className={inputClass}
            />
          </label>
        )}

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-gray-900">Metode pembayaran</span>
          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
            className={inputClass}
          >
            {PAYMENT_METHODS.map((method) => (
              <option key={method.value} value={method.value}>
                {method.label}
              </option>
            ))}
          </select>
        </label>

        {chosen.some(needsLocation) && <LocationNotice />}
        {priceChanges && <PriceChangeNotice changes={priceChanges} />}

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
          Semua pesanan dibuat sekaligus. Kalau salah satu barang sudah tidak tersedia, tidak
          ada pesanan yang dibuat dan keranjangmu tetap utuh.
        </p>
      </aside>
    </form>
  );
}
