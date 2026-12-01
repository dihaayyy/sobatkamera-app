"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Heart,
  LoaderCircle,
  LocateFixed,
  MapPinOff,
  Minus,
  Plus,
  ShoppingCart,
} from "lucide-react";
import { MAX_CART_QUANTITY, cartErrorMessage } from "@/lib/cart-checkout";
import { useAuth } from "@/contexts/AuthContext";
import { useNavbarData } from "@/lib/use-navbar-data";
import { ApiError } from "@/lib/api";
import { formatDistance, type Coordinates } from "@/lib/buyer-location";
import { formatDateTime, formatRupiah } from "@/lib/format";
import { loginHrefForCurrentPage } from "@/lib/redirect";
import { DEPOSIT_RATE, addDays, depositFor, toDateInput } from "@/lib/rental";
import { useBuyerLocation } from "@/lib/use-buyer-location";
import {
  PAYMENT_METHODS,
  transactionService,
  type OnlinePaymentStart,
  type PaymentMethod,
} from "@/services/transaction.service";

type Mode = "sewa" | "beli";

// Jangkauan sewa toko; inRange null = lokasi pembeli belum diketahui
export type RentalRange = {
  radiusKm: number;
  distanceKm?: number;
  inRange: boolean | null;
};

type ProductActionsProps = {
  productId: string;
  ownerId: string;
  rentPricePerDay?: number;
  sellPrice?: number;
  sellStock?: number;
  initialMode?: Mode;
  rentalRange?: RentalRange;
  buyerLocation?: Coordinates | null;
};

function RentalRangeNotice({ range }: { range: RentalRange }) {
  const { enable, isLocating, error } = useBuyerLocation();

  if (range.inRange === false) {
    return (
      <div className="flex gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
        <MapPinOff className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          Lokasimu ± {formatDistance(range.distanceKm ?? 0)} dari toko, di luar jangkauan
          sewa (maks. {range.radiusKm} km).
        </p>
      </div>
    );
  }

  if (range.inRange) {
    return (
      <p className="text-xs text-gray-600">
        ± {formatDistance(range.distanceKm ?? 0)} dari lokasimu · dalam jangkauan sewa
      </p>
    );
  }

  return (
    <div className="text-xs text-gray-600">
      <p>
        Toko ini melayani sewa dalam radius {range.radiusKm} km.{" "}
        <button
          type="button"
          onClick={enable}
          disabled={isLocating}
          className="inline-flex items-center gap-1 font-medium text-gray-900 underline underline-offset-2 disabled:opacity-60"
        >
          {isLocating ? (
            <LoaderCircle className="h-3 w-3 animate-spin" />
          ) : (
            <LocateFixed className="h-3 w-3" />
          )}
          Cek dari lokasiku
        </button>
      </p>
      {error && <p className="mt-1 text-red-600">{error}</p>}
    </div>
  );
}

const DAY_MS = 24 * 60 * 60 * 1000;

// Bayar di tempat tidak punya tenggat; selain itu backend memberi batas waktu bayar
const paymentNote = (deadline: string | null) =>
  deadline
    ? `Selesaikan pembayaran sebelum ${formatDateTime(deadline)} agar pesanan tidak dibatalkan otomatis.`
    : "Menunggu konfirmasi pemilik.";

const inputClass =
  "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-gray-900";

export default function ProductActions({
  productId,
  ownerId,
  rentPricePerDay,
  sellPrice,
  sellStock = 1,
  initialMode,
  rentalRange,
  buyerLocation,
}: ProductActionsProps) {
  const router = useRouter();
  const { user, token, isAuthenticated, isLoading } = useAuth();

  const canRent = rentPricePerDay !== undefined;
  const canBuy = sellPrice !== undefined;
  const outOfRange = rentalRange?.inRange === false;
  const [mode, setMode] = useState<Mode>(
    (initialMode === "beli" || outOfRange) && canBuy ? "beli" : canRent ? "sewa" : "beli"
  );
  // Tombol sewa (pesan & keranjang) dimatikan kalau pembeli di luar jangkauan toko
  const rentBlocked = mode === "sewa" && outOfRange;

  const today = toDateInput(new Date());
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(addDays(today, 1));
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    PAYMENT_METHODS[0].value
  );
  const maxQuantity = Math.max(1, Math.min(sellStock, MAX_CART_QUANTITY));
  const [quantity, setQuantity] = useState(1);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const { addToCart, setWishlisted, wishlistIds, refresh: refreshNavbar } = useNavbarData();
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [cartNotice, setCartNotice] = useState<string | null>(null);
  const [isTogglingWishlist, setIsTogglingWishlist] = useState(false);
  const inWishlist = wishlistIds.includes(productId);

  const rentalDays = useMemo(() => {
    const diff =
      new Date(`${endDate}T00:00:00`).getTime() -
      new Date(`${startDate}T00:00:00`).getTime();
    return Number.isNaN(diff) ? 0 : Math.max(0, Math.round(diff / DAY_MS));
  }, [startDate, endDate]);
  const rentalTotal = (rentPricePerDay ?? 0) * rentalDays;
  const rentalDeposit = depositFor(rentalTotal);

  const rentalDateError = () => {
    if (!startDate || !endDate) return "Lengkapi tanggal mulai dan selesai sewa.";
    if (rentalDays < 1) return "Tanggal selesai harus setelah tanggal mulai.";
    return null;
  };

  if (!canRent && !canBuy) {
    return (
      <p className="rounded-lg bg-gray-100 px-4 py-3 text-sm text-gray-600">
        Produk ini sedang tidak tersedia untuk disewa maupun dibeli.
      </p>
    );
  }

  if (user?.user_id === ownerId) {
    return (
      <p className="rounded-lg bg-gray-100 px-4 py-3 text-sm text-gray-600">
        Ini produk milikmu. Kamu tidak bisa menyewa atau membelinya sendiri.
      </p>
    );
  }

  const handleStartChange = (value: string) => {
    setStartDate(value);
    if (endDate <= value) setEndDate(addDays(value, 1));
  };

  // Simpan pilihan saat ini (mode & lama sewa) ke keranjang
  const handleAddToCart = async () => {
    setError(null);
    setCartNotice(null);

    if (!isAuthenticated) {
      router.push(loginHrefForCurrentPage());
      return;
    }
    const dateError = mode === "sewa" ? rentalDateError() : null;
    if (dateError) {
      setError(dateError);
      return;
    }

    setIsAddingToCart(true);
    try {
      await addToCart(
        mode === "sewa"
          ? { product_id: productId, mode, rental_days: rentalDays }
          : { product_id: productId, mode, quantity }
      );
      setCartNotice(
        mode === "sewa"
          ? `Ditambahkan ke keranjang: sewa ${rentalDays} hari.`
          : quantity > 1
            ? `Ditambahkan ke keranjang: ${quantity} unit.`
            : "Ditambahkan ke keranjang."
      );
    } catch (err) {
      setError(cartErrorMessage(err, "Gagal menambahkan ke keranjang."));
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      router.push(loginHrefForCurrentPage());
      return;
    }

    setIsTogglingWishlist(true);
    try {
      await setWishlisted(productId, !inWishlist);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Gagal memperbarui wishlist.");
    } finally {
      setIsTogglingWishlist(false);
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!isAuthenticated) {
      // Setelah login, kembali ke halaman produk ini
      router.push(loginHrefForCurrentPage());
      return;
    }

    const dateError = mode === "sewa" ? rentalDateError() : null;
    if (dateError) {
      setError(dateError);
      return;
    }

    if (mode === "beli") {
      setIsSubmitting(true);
      try {
        const item = await addToCart({ product_id: productId, mode, quantity, replace_quantity: true });
        router.push(`/cart?pilih=${encodeURIComponent(item.cart_item_id)}`);
      } catch (err) {
        setError(cartErrorMessage(err, "Gagal melanjutkan ke checkout."));
        setIsSubmitting(false);
      }
      return;
    }

    let redirecting = false;
    const continueToPayment = (payment: OnlinePaymentStart, orderPath: string) => {
      redirecting = true;
      if (payment.invoice_url) window.location.assign(payment.invoice_url);
      else router.push(orderPath);
    };

    setIsSubmitting(true);
    try {
      const rental = await transactionService.createRental(
        {
          product_id: productId,
          tanggal_mulai: startDate,
          tanggal_selesai: endDate,
          payment_method: paymentMethod,
          ...(buyerLocation && { buyer_location: buyerLocation }),
        },
        token
      );
      if (rental.payment) {
        continueToPayment(rental.payment, `/orders/sewa/${rental.rental_transaction_id}`);
        return;
      }
      const deposit = Number(rental.deposit_amount ?? 0);
      setSuccess(
        `Pesanan sewa dibuat dengan total ${formatRupiah(
          Number(rental.total_harga) + deposit
        )} (sudah termasuk deposit ${formatRupiah(deposit)}). ${paymentNote(
          rental.payment_deadline
        )}`
      );
      // Muat ulang data server supaya stok terbaru tampil,
      // dan navbar supaya notifikasi tenggat pembayaran langsung muncul
      router.refresh();
      void refreshNavbar();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Pesanan gagal dibuat."
      );
    } finally {
      // Tetap "memproses" sampai halaman pembayaran terbuka
      if (!redirecting) setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-gray-200 p-5">
      {canRent && canBuy && (
        <div className="mb-5">
          <p className="mb-2 text-sm font-medium text-gray-900">Mau sewa atau beli?</p>
          <div className="grid grid-cols-2 gap-2">
            {(["sewa", "beli"] as const).map((option) => {
              const active = mode === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setMode(option);
                    setError(null);
                    setSuccess(null);
                  }}
                  className={`rounded-lg border px-3 py-2.5 text-left transition-colors ${
                    active
                      ? "border-black bg-black text-white"
                      : "border-gray-300 bg-white text-gray-900 hover:border-gray-900"
                  }`}
                >
                  <span className="block text-sm font-semibold">
                    {option === "sewa" ? "Sewa" : "Beli"}
                  </span>
                  <span className={`block text-xs ${active ? "text-gray-300" : "text-gray-500"}`}>
                    {option === "sewa"
                      ? `${formatRupiah(rentPricePerDay ?? 0)}/hari`
                      : formatRupiah(sellPrice ?? 0)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {success ? (
        <div className="flex flex-col items-center py-4 text-center">
          <CheckCircle2 className="h-10 w-10 text-green-600" />
          <p className="mt-3 font-semibold text-gray-900">Pesanan berhasil!</p>
          <p className="mt-1 text-sm text-gray-600">{success}</p>
          <button
            type="button"
            onClick={() => setSuccess(null)}
            className="mt-5 rounded-lg border border-gray-900 px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-100"
          >
            Buat pesanan lain
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "sewa" ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1 block text-sm font-medium text-gray-900">
                    Mulai
                  </span>
                  <input
                    type="date"
                    required
                    min={today}
                    value={startDate}
                    onChange={(e) => handleStartChange(e.target.value)}
                    className={inputClass}
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-sm font-medium text-gray-900">
                    Selesai
                  </span>
                  <input
                    type="date"
                    required
                    min={addDays(startDate, 1)}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className={inputClass}
                  />
                </label>
              </div>

              <dl className="space-y-1 rounded-lg bg-gray-50 p-3 text-sm">
                <div className="flex justify-between text-gray-600">
                  <dt>
                    {formatRupiah(rentPricePerDay ?? 0)} × {rentalDays} hari
                  </dt>
                  <dd>{formatRupiah(rentalTotal)}</dd>
                </div>
                <div className="flex justify-between text-gray-600">
                  <dt>Deposit ({DEPOSIT_RATE * 100}%)</dt>
                  <dd>{formatRupiah(rentalDeposit)}</dd>
                </div>
                <div className="flex justify-between border-t border-gray-200 pt-1 font-semibold text-gray-900">
                  <dt>Total Keseluruhan</dt>
                  <dd>{formatRupiah(rentalTotal + rentalDeposit)}</dd>
                </div>
              </dl>

              {rentalRange && <RentalRangeNotice range={rentalRange} />}
            </>
          ) : (
            <>
              <div className="flex items-end justify-between gap-3">
                <div>
                  <span className="mb-1 block text-sm font-medium text-gray-900">Jumlah</span>
                  <div className="flex items-center rounded-lg border border-gray-300">
                    <button
                      type="button"
                      onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                      disabled={quantity <= 1}
                      aria-label="Kurangi jumlah"
                      className="flex h-9 w-9 items-center justify-center text-gray-700 disabled:opacity-40"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-10 text-center text-sm font-medium text-gray-900">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((value) => Math.min(maxQuantity, value + 1))}
                      disabled={quantity >= maxQuantity}
                      aria-label="Tambah jumlah"
                      className="flex h-9 w-9 items-center justify-center text-gray-700 disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <span className="pb-2 text-xs text-gray-500">Stok {sellStock}</span>
              </div>
              <div className="flex justify-between rounded-lg bg-gray-50 p-3 text-sm font-semibold text-gray-900">
                <span>{quantity > 1 ? `Harga (${quantity} × ${formatRupiah(sellPrice ?? 0)})` : "Harga"}</span>
                <span>{formatRupiah((sellPrice ?? 0) * quantity)}</span>
              </div>
              <p className="text-xs text-gray-500">
                Pilih kirim via kurir (JNE, J&amp;T, SPX, dll., bisa COD) atau ambil di toko di
                halaman checkout.
              </p>
            </>
          )}

          {mode === "sewa" && (
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-gray-900">
                Metode pembayaran
              </span>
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
          )}

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting || isLoading || rentBlocked}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-black py-3 font-medium text-white transition-colors hover:bg-gray-800 disabled:opacity-60"
          >
            {isSubmitting && <LoaderCircle className="h-4 w-4 animate-spin" />}
            {!isAuthenticated
              ? `Masuk untuk ${mode === "sewa" ? "menyewa" : "membeli"}`
              : mode === "sewa"
                ? "Sewa Sekarang"
                : "Beli Sekarang"}
          </button>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isAddingToCart || isLoading || rentBlocked}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-900 py-2.5 text-sm font-medium text-gray-900 transition-colors hover:bg-gray-100 disabled:opacity-60"
            >
              {isAddingToCart ? (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              ) : (
                <ShoppingCart className="h-4 w-4" />
              )}
              Tambah ke keranjang
            </button>
            <button
              type="button"
              onClick={handleToggleWishlist}
              disabled={isTogglingWishlist || isLoading}
              aria-pressed={inWishlist}
              aria-label={inWishlist ? "Hapus dari wishlist" : "Tambah ke wishlist"}
              title={inWishlist ? "Hapus dari wishlist" : "Tambah ke wishlist"}
              className="flex w-11 shrink-0 items-center justify-center rounded-lg border border-gray-900 text-gray-900 transition-colors hover:bg-gray-100 disabled:opacity-60"
            >
              <Heart
                className={`h-4 w-4 ${inWishlist ? "fill-red-600 text-red-600" : ""}`}
              />
            </button>
          </div>

          {cartNotice && (
            <p role="status" className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
              {cartNotice}
            </p>
          )}

          {!isAuthenticated && (
            <p className="text-center text-xs text-gray-500">
              Belum punya akun?{" "}
              <Link href="/register" className="font-medium text-gray-900 underline">
                Daftar gratis
              </Link>
            </p>
          )}
        </form>
      )}
    </div>
  );
}
