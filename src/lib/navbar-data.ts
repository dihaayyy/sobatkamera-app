// Data dropdown navbar (notifikasi, chat, komplain, ulasan, keranjang, wishlist).
// Diambil dari backend lalu diubah ke tipe di bawah oleh fungsi di navbar-mappers.ts.

import { navbarService } from "@/services/navbar.service";
import type { ApiStore } from "@/types/store";
import type { ShippingStatus } from "@/services/transaction.service";
import {
  mapCartItem,
  mapComplaint,
  mapConversation,
  mapNotification,
  mapPendingReview,
  mapWishlistItem,
} from "@/lib/navbar-mappers";

export type TransactionType = "sewa" | "beli";
export type OrderStatus = "diproses" | "siap_diambil" | "diantar" | "sampai";

export type NotificationType =
  | "order"
  | "rental_deadline"
  | "payment_deadline"
  | "payment_expired" // pesanan dibatalkan otomatis karena lewat tenggat pembayaran
  | "deposit_refunded"
  | "review_received"
  | "complaint_received"
  | "product_published"
  | "product_rejected"
  | "product_pending_review" // untuk admin -> produk menunggu verifikasi
  | "new_order" // untuk penjual -> pesanan baru masuk
  | "shipping_update"; // untuk pembeli -> status paket kurir

export type NotificationItem = {
  id: string;
  type: NotificationType;
  productName: string;
  transaction?: TransactionType; // kosong untuk notifikasi produk
  status?: OrderStatus; // untuk type "order"
  deadline?: string; // untuk type tenggat & payment_expired
  amount?: number; // untuk tenggat pembayaran
  rating?: number; // untuk ulasan baru
  note?: string; // isi ulasan / masalah komplain / alasan produk ditolak / resi
  shippingStatus?: ShippingStatus; // untuk shipping_update
  createdAt: string;
  read: boolean;
  href: string;
};

export type ChatThread = {
  id: string;
  sellerId: string;
  contactName: string; // nama toko kalau ia penjual, nama orangnya kalau pembeli
  contactRole: "penjual" | "pembeli";
  product?: { id: string; name: string; image?: string };
  lastMessage: string;
  lastMessageMine: boolean;
  updatedAt: string;
  unread: number;
  href: string;
};

export type ComplaintStatus = "menunggu" | "diproses" | "selesai";

export type Complaint = {
  id: string;
  orderCode: string;
  productName: string;
  issue: string;
  status: ComplaintStatus;
  updatedAt: string;
  unread: boolean;
  href: string;
};

export type PendingReview = {
  id: string;
  productName: string;
  storeName: string;
  completedAt: string;
  href: string;
};

export type CartItem = {
  id: string;
  productName: string;
  storeName: string;
  mode: TransactionType;
  price: number; // harga per hari (sewa) atau harga beli
  days?: number; // khusus sewa
  quantity: number;
  image?: string;
  available: boolean; // false jika stok habis / produk tidak tayang lagi
};

export type WishlistItem = {
  id: string;
  productName: string;
  storeName: string;
  rentPricePerDay?: number;
  sellPrice?: number;
  image?: string;
  href: string;
};

export type NavbarData = {
  notifications: NotificationItem[];
  // Total belum dibaca dari backend (daftar di atas hanya 10 terbaru)
  unreadNotificationCount: number;
  chats: ChatThread[];
  complaints: Complaint[];
  pendingReviews: PendingReview[];
  cart: CartItem[];
  wishlist: WishlistItem[];
  wishlistIds: string[];
  // undefined = belum dimuat, null = belum mengaktifkan toko
  store: ApiStore | null | undefined;
  activeOrders: { rentals: number; sales: number; total: number };
};

export const EMPTY_NAVBAR_DATA: NavbarData = {
  notifications: [],
  unreadNotificationCount: 0,
  chats: [],
  complaints: [],
  pendingReviews: [],
  cart: [],
  wishlist: [],
  wishlistIds: [],
  store: undefined,
  activeOrders: { rentals: 0, sales: 0, total: 0 },
};

// Ambil semua data dropdown dalam satu request (GET /me/summary).
// Hanya bagian yang berhasil dimuat backend yang dikembalikan,
// jadi satu bagian gagal tidak menghapus data bagian lain.
export async function fetchNavbarData(token: string): Promise<Partial<NavbarData>> {
  const summary = await navbarService.summary(token);

  const result: Partial<NavbarData> = {};
  if (summary.notifications) {
    result.notifications = summary.notifications.notifications.map(mapNotification);
    result.unreadNotificationCount = summary.notifications.unread_count;
  }
  if (summary.conversations) {
    result.chats = summary.conversations.conversations.map(mapConversation);
  }
  if (summary.complaints) {
    result.complaints = summary.complaints.complaints.map(mapComplaint);
  }
  if (summary.pending_reviews) {
    result.pendingReviews = summary.pending_reviews.map(mapPendingReview);
  }
  if (summary.cart) {
    result.cart = summary.cart.items.map(mapCartItem);
  }
  if (summary.wishlist) {
    result.wishlist = summary.wishlist.items.map(mapWishlistItem);
  }
  if (summary.wishlist_ids) {
    result.wishlistIds = summary.wishlist_ids;
  }
  if (summary.active_orders) {
    result.activeOrders = summary.active_orders;
  }
  // Selalu ditimpa: null di sini berarti toko memang belum aktif
  result.store = summary.store;
  return result;
}

export const cartItemTotal = (item: CartItem) =>
  item.mode === "sewa" ? item.price * (item.days ?? 1) : item.price * item.quantity;
