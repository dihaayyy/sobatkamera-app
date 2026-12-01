import { ApiError } from "@/lib/api";
import { formatRupiah } from "@/lib/format";
import { depositFor } from "@/lib/rental";
import type { ShippingRate } from "@/services/shipping.service";
import {
  COD_PAYMENT_METHOD,
  PAYMENT_METHODS,
  type CheckoutPaymentMethod,
} from "@/services/transaction.service";
import type { ApiCartItem } from "@/types/navbar-api";

export const MAX_RENTAL_DAYS = 90;
export const MAX_CART_QUANTITY = 99;
export const POSTAL_CODE_PATTERN = /^\d{5}$/;

export type CartMode = ApiCartItem["mode"];

// ---- Status satu item ----

export const storeNameOf = (item: ApiCartItem) =>
  item.product.owner.store?.nama_toko ?? item.product.owner.name;

export const rentalDaysOf = (item: ApiCartItem) => item.rental_days ?? 1;

export const quantityOf = (item: ApiCartItem) => (item.mode === "beli" ? item.quantity ?? 1 : 1);

export const lineTotal = (item: ApiCartItem) =>
  item.price * (item.mode === "sewa" ? rentalDaysOf(item) : quantityOf(item));

export const isOutOfRange = (item: ApiCartItem) =>
  item.mode === "sewa" && item.rental_reach?.dalam_jangkauan_sewa === false;

// Toko membatasi jangkauan sewa, tapi lokasi pembeli belum diketahui
export const needsLocation = (item: ApiCartItem) =>
  item.mode === "sewa" &&
  item.rental_reach !== null &&
  item.rental_reach.dalam_jangkauan_sewa === null;

export const exceedsStock = (item: ApiCartItem) => item.exceeds_stock === true;

export const canCheckout = (item: ApiCartItem) =>
  item.is_available && !isOutOfRange(item) && !exceedsStock(item);

export const canSwitchMode = (item: ApiCartItem, mode: CartMode, cart: ApiCartItem[]) => {
  const { product } = item;
  const offered =
    product.status === "published" &&
    (mode === "sewa"
      ? Number(product.harga_sewa_per_hari ?? 0) > 0 &&
        product.stok_sewa > 0 &&
        item.rental_reach?.dalam_jangkauan_sewa !== false
      : Number(product.harga_jual ?? 0) > 0 && product.stok_jual > 0);
  const duplicate = cart.some(
    (other) =>
      other.cart_item_id !== item.cart_item_id &&
      other.product.product_id === product.product_id &&
      other.mode === mode
  );
  return offered && !duplicate;
};

export function groupByStore(items: ApiCartItem[]) {
  const groups = new Map<string, ApiCartItem[]>();
  for (const item of items) {
    const key = item.product.owner.user_id;
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return [...groups.values()];
}

// Pesan error keranjang

type InsufficientStock = { code: "insufficient_stock"; stock: number; in_cart: number };

const isInsufficientStock = (details: unknown): details is InsufficientStock =>
  typeof details === "object" &&
  details !== null &&
  (details as { code?: unknown }).code === "insufficient_stock";

export const cartErrorMessage = (error: unknown, fallback: string) => {
  if (!(error instanceof ApiError)) return fallback;
  if (!isInsufficientStock(error.details)) return error.message;

  const { stock, in_cart: inCart } = error.details;
  if (stock <= 0) return "Stok produk ini sudah habis.";
  if (inCart <= 0) return `Stok tinggal ${stock}. Kurangi jumlahnya.`;
  const canAdd = Math.max(0, stock - inCart);
  return canAdd > 0
    ? `Stok tinggal ${stock} dan ${inCart} sudah ada di keranjangmu, jadi kamu hanya bisa menambah ${canAdd} lagi.`
    : `Stok tinggal ${stock} dan semuanya sudah ada di keranjangmu.`;
};

// ---- Ringkasan biaya ----

export type CartSummary = ReturnType<typeof summarizeCart>;

export const summarizeCart = (chosen: ApiCartItem[], shipping: number) => {
  const rentals = chosen.filter((item) => item.mode === "sewa");
  const purchases = chosen.filter((item) => item.mode === "beli");
  const rent = rentals.reduce((sum, item) => sum + lineTotal(item), 0);
  const deposit = rentals.reduce((sum, item) => sum + depositFor(lineTotal(item)), 0);
  const purchase = purchases.reduce((sum, item) => sum + lineTotal(item), 0);
  return {
    rent,
    deposit,
    purchase,
    shipping,
    rentCount: rentals.length,
    purchaseCount: purchases.reduce((sum, item) => sum + quantityOf(item), 0), // jumlah unit
    total: rent + deposit + purchase + shipping,
  };
};

// ---- Pengiriman & pembayaran ----

export const formatWeight = (grams: number) =>
  grams < 1000
    ? `${grams} g`
    : `${(grams / 1000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} kg`;

export const rateLabel = (rate: ShippingRate) =>
  `${rate.courier_name} ${rate.service_name} · ${formatRupiah(rate.price)} · ${rate.etd}${
    rate.cod ? " · bisa COD" : ""
  }`;

export type PaymentOption = { value: CheckoutPaymentMethod; label: string; disabled?: boolean };

// Kurir: bayar online atau COD. Ambil di toko: bayar online atau di toko.
export const paymentOptionsFor = ({
  byCourier,
  hasRentals,
  codAvailable,
}: {
  byCourier: boolean;
  hasRentals: boolean;
  codAvailable: boolean;
}): PaymentOption[] => {
  if (!byCourier) return [...PAYMENT_METHODS];
  const reason = hasRentals ? "tidak bisa digabung dengan sewa" : "pilih kurir yang bisa COD";
  return [
    PAYMENT_METHODS[0],
    {
      ...COD_PAYMENT_METHOD,
      disabled: !codAvailable,
      label: codAvailable ? COD_PAYMENT_METHOD.label : `${COD_PAYMENT_METHOD.label} - ${reason}`,
    },
  ];
};

// Pilihan pembeli kalau masih valid; kalau tidak (mis. ganti ke kurir), pilihan pertama
export const resolvePayment = (options: PaymentOption[], selected: CheckoutPaymentMethod) =>
  options.some((option) => option.value === selected && !option.disabled)
    ? selected
    : options[0].value;

// ---- Validasi sebelum dikirim ----

// Pesan error pertama yang ditemukan, atau null kalau siap dikirim
export const checkoutProblem = ({
  chosen,
  maxItems,
  today,
  startOf,
  courier,
}: {
  chosen: ApiCartItem[];
  maxItems: number;
  today: string;
  startOf: (item: ApiCartItem) => string;
  courier: null | {
    address: string;
    validPostalCode: boolean;
    allCouriersChosen: boolean;
    ratesLoading: boolean;
  };
}): string | null => {
  const rentals = chosen.filter((item) => item.mode === "sewa");

  if (chosen.length === 0) return "Pilih minimal satu barang untuk di-checkout.";
  if (chosen.length > maxItems) return `Maksimal ${maxItems} barang per checkout.`;
  if (rentals.some((item) => !startOf(item))) return "Lengkapi tanggal mulai sewa.";
  if (rentals.some((item) => startOf(item) < today)) {
    return "Tanggal mulai sewa tidak boleh sebelum hari ini.";
  }
  if (chosen.some(needsLocation)) {
    return "Bagikan lokasimu dulu untuk menyewa dari toko yang membatasi jangkauan sewa.";
  }
  if (courier) {
    if (courier.address.trim().length < 10) return "Alamat pengiriman minimal 10 karakter.";
    if (!courier.validPostalCode) return "Kode pos harus 5 angka.";
    if (!courier.allCouriersChosen) {
      return courier.ratesLoading ? "Tunggu ongkir selesai dimuat." : "Pilih kurir untuk setiap toko.";
    }
  }
  return null;
};
