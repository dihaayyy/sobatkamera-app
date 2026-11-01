import { apiFetch } from "@/lib/api";
import type { ApiCart, ApiCartItem } from "@/types/navbar-api";
import type { RentalTransaction, SaleTransaction } from "@/services/transaction.service";

export const MAX_CHECKOUT_ITEMS = 20;

export type CheckoutRequest = {
  items: { cart_item_id: string; tanggal_mulai?: string }[]; // tanggal_mulai wajib untuk sewa
  payment_method?: string;
  shipping_address?: string; // wajib kalau ada item beli
};

export type CheckoutResult = {
  rentals: RentalTransaction[];
  sales: SaleTransaction[];
  total_due: number; // biaya sewa + deposit + harga beli
};

export const cartService = {
  get: (token: string | null) => apiFetch<ApiCart>("/cart", { token, cache: "no-store" }),

  updateItem: (id: string, data: { mode?: "sewa" | "beli"; rental_days?: number }) =>
    apiFetch<ApiCartItem>(`/cart/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: data,
    }),

  checkout: (data: CheckoutRequest) =>
    apiFetch<CheckoutResult>("/cart/checkout", { method: "POST", body: data }),
};
