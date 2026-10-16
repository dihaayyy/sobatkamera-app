// Data dropdown navbar (notifikasi, chat, komplain, ulasan, keranjang, wishlist).
// Diambil dari backend lalu diubah ke tipe di bawah oleh fungsi di navbar-mappers.ts.
// State & aksinya ada di contexts/NavbarDataContext.tsx.
import { navbarService } from "@/services/navbar.service";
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
  | "payment_expired"; // pesanan dibatalkan otomatis karena lewat tenggat pembayaran

export type NotificationItem = {
  id: string;
  type: NotificationType;
  productName: string;
  transaction: TransactionType;
  status?: OrderStatus; // untuk type "order"
  deadline?: string; // untuk type tenggat & payment_expired
  amount?: number; // untuk tenggat pembayaran
  createdAt: string;
  read: boolean;
  href: string;
};

export type ChatThread = {
  id: string;
  storeName: string;
  productName?: string;
  lastMessage: string;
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
};

export const EMPTY_NAVBAR_DATA: NavbarData = {
  notifications: [],
  unreadNotificationCount: 0,
  chats: [],
  complaints: [],
  pendingReviews: [],
  cart: [],
  wishlist: [],
};

// Ambil semua data dropdown. Hanya bagian yang berhasil yang dikembalikan,
// jadi satu endpoint gagal tidak menghapus data bagian lain.
export async function fetchNavbarData(token: string): Promise<Partial<NavbarData>> {
  const [notifications, chats, complaints, pendingReviews, cart, wishlist] =
    await Promise.allSettled([
      navbarService.notifications(token),
      navbarService.conversations(token),
      navbarService.complaints(token),
      navbarService.pendingReviews(token),
      navbarService.cart(token),
      navbarService.wishlist(token),
    ]);

  const result: Partial<NavbarData> = {};
  if (notifications.status === "fulfilled") {
    result.notifications = notifications.value.notifications.map(mapNotification);
    result.unreadNotificationCount = notifications.value.unread_count;
  }
  if (chats.status === "fulfilled") {
    result.chats = chats.value.conversations.map(mapConversation);
  }
  if (complaints.status === "fulfilled") {
    result.complaints = complaints.value.complaints.map(mapComplaint);
  }
  if (pendingReviews.status === "fulfilled") {
    result.pendingReviews = pendingReviews.value.map(mapPendingReview);
  }
  if (cart.status === "fulfilled") {
    result.cart = cart.value.items.map(mapCartItem);
  }
  if (wishlist.status === "fulfilled") {
    result.wishlist = wishlist.value.items.map(mapWishlistItem);
  }
  return result;
}

export const cartItemTotal = (item: CartItem) =>
  item.mode === "sewa" ? item.price * (item.days ?? 1) : item.price;
