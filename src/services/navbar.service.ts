import { apiFetch } from "@/lib/api";
import type {
  AddToCartRequest,
  ApiCartItem,
  ApiNavbarSummary,
} from "@/types/navbar-api";

// Semua endpoint ini wajib login, jadi token selalu dikirim
export const navbarService = {
  // Notifikasi, chat, komplain, ulasan, keranjang & wishlist sekaligus (10 terbaru per bagian)
  summary: (token: string) =>
    apiFetch<ApiNavbarSummary>("/me/summary", { token }),

  // Notifikasi
  markNotificationRead: (id: string, token: string) =>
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
  checkWishlist: (productId: string, token: string) =>
    apiFetch<{ product_id: string; in_wishlist: boolean }>(
      `/wishlist/${encodeURIComponent(productId)}`,
      { token }
    ),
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
