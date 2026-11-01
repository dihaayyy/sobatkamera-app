import { apiFetch } from "@/lib/api";
import type {
  AddToCartRequest,
  ApiCartItem,
  ApiNavbarSummary,
  ApiNotificationList,
  ApiWishlistPage,
} from "@/types/navbar-api";
import type { PaginationMeta } from "@/types/product";

// Semua endpoint ini wajib login, jadi token selalu dikirim
export const navbarService = {
  // Notifikasi, chat, komplain, ulasan, keranjang & wishlist sekaligus (10 terbaru per bagian)
  summary: (token: string) =>
    apiFetch<ApiNavbarSummary>("/me/summary", { token }),

  // Notifikasi
  notifications: (
    query: { page?: number; limit?: number; category?: "transaksi" | "tenggat" },
    token: string | null
  ) =>
    apiFetch<ApiNotificationList & { meta: PaginationMeta }>("/notifications", {
      query,
      token,
      cache: "no-store",
    }),
  deleteNotification: (id: string) =>
    apiFetch<null>(`/notifications/${encodeURIComponent(id)}`, { method: "DELETE" }),
  markNotificationRead: (id: string, token?: string) =>
    apiFetch<unknown>(`/notifications/${encodeURIComponent(id)}/read`, {
      method: "PUT",
      token,
    }),
  markAllNotificationsRead: (token: string) =>
    apiFetch<{ updated: number }>("/notifications/read-all", {
      method: "PUT",
      token,
    }),

  // Keranjang
  addToCart: (data: AddToCartRequest, token: string) =>
    apiFetch<ApiCartItem>("/cart", { method: "POST", body: data, token }),
  removeCartItem: (id: string, token: string) =>
    apiFetch<null>(`/cart/${encodeURIComponent(id)}`, {
      method: "DELETE",
      token,
    }),

  // Wishlist
  wishlist: (query: { page?: number; limit?: number }, token: string | null) =>
    apiFetch<ApiWishlistPage>("/wishlist", { query, token, cache: "no-store" }),
  addToWishlist: (productId: string, token: string) =>
    apiFetch<unknown>("/wishlist", {
      method: "POST",
      body: { product_id: productId },
      token,
    }),
  removeFromWishlist: (productId: string, token: string) =>
    apiFetch<null>(`/wishlist/${encodeURIComponent(productId)}`, {
      method: "DELETE",
      token,
    }),
};
