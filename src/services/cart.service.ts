import { ApiError, apiFetch } from "@/lib/api";
import type { Coordinates } from "@/lib/buyer-location";
import type { ApiCart, ApiCartItem } from "@/types/navbar-api";
import type {
  CheckoutPaymentMethod,
  OnlinePaymentStart,
  RentalTransaction,
  SaleTransaction,
  ShippingMethod,
} from "@/services/transaction.service";

export const MAX_CHECKOUT_ITEMS = 20;

export type CheckoutRequest = {
  items: {
    cart_item_id: string;
    tanggal_mulai?: string; // wajib untuk sewa
    expected_price?: number; // harga satuan yang tampil - ditolak (409) kalau sudah berubah
  }[];
  payment_method: CheckoutPaymentMethod;
  // Item beli: ambil di toko (default) atau kurir (alamat, kode pos, dan kurir per toko wajib)
  shipping_method?: ShippingMethod;
  shipping_address?: string;
  shipping_postal_code?: string;
  couriers?: {
    seller_id: string;
    courier_code: string;
    service_code: string;
    expected_cost?: number; // ditolak (409) kalau ongkir sudah berubah
  }[];
  buyer_location?: Coordinates; // jangkauan sewa & perkiraan jarak kurir
};

export type PriceChange = {
  cart_item_id: string;
  nama_kamera: string;
  mode: "sewa" | "beli";
  old_price: number;
  new_price: number;
};

export function priceChangesOf(error: unknown): PriceChange[] | null {
  if (!(error instanceof ApiError) || error.status !== 409) return null;
  const changes = (error.details as { price_changes?: PriceChange[] } | undefined)?.price_changes;
  return Array.isArray(changes) && changes.length > 0 ? changes : null;
}

export type CheckoutResult = {
  rentals: RentalTransaction[];
  sales: SaleTransaction[];
  shipping_total: number; // ongkir semua paket kurir
  total_due: number; // biaya sewa + deposit + harga beli + ongkir
  payment: OnlinePaymentStart | null; // satu tagihan Xendit untuk semua pesanan
};

export const cartService = {
  get: (token: string | null, buyer?: Coordinates | null) =>
    apiFetch<ApiCart>("/cart", {
      token,
      query: { lat: buyer?.lat, lng: buyer?.lng },
      cache: "no-store",
    }),

  updateItem: (
    id: string,
    data: { mode?: "sewa" | "beli"; rental_days?: number; quantity?: number }
  ) =>
    apiFetch<ApiCartItem>(`/cart/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: data,
    }),

  checkout: (data: CheckoutRequest) =>
    apiFetch<CheckoutResult>("/cart/checkout", { method: "POST", body: data }),
};
