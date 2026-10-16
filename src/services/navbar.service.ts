import { apiFetch } from "@/lib/api";
import type {
  AddToCartRequest,
  ApiCart,
  ApiCartItem,
  ApiComplaintList,
  ApiConversationList,
  ApiNotificationList,
  ApiPendingReview,
  ApiWishlist,
} from "@/types/navbar-api";

const DROPDOWN_LIMIT = 10;

// Semua endpoint ini wajib login, jadi token selalu dikirim
export const navbarService = {
  notifications: (token: string) =>
    apiFetch<ApiNotificationList>("/notifications", {
      token,
      query: { limit: DROPDOWN_LIMIT },
    }),
  conversations: (token: string) =>
    apiFetch<ApiConversationList>("/chats", { token }),
  complaints: (token: string) =>
    apiFetch<ApiComplaintList>("/complaints/my-complaints", {
      token,
      query: { limit: DROPDOWN_LIMIT },
    }),
  pendingReviews: (token: string) =>
    apiFetch<ApiPendingReview[]>("/reviews/pending", { token }),
  cart: (token: string) => apiFetch<ApiCart>("/cart", { token }),
  wishlist: (token: string) =>
    apiFetch<ApiWishlist>("/wishlist", {
      token,
      query: { limit: DROPDOWN_LIMIT },
    }),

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
