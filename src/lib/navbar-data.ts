// Data dropdown navbar (notifikasi, chat, keranjang, wishlist).
// Backend belum punya endpoint untuk semua ini, jadi sementara memakai data dummy.
// Nanti cukup ganti isi `useNavbarData()` dengan request ke API; komponen tidak perlu diubah.
import { useState } from "react";

export type TransactionType = "sewa" | "beli";
export type OrderStatus = "diproses" | "siap_diambil" | "diantar" | "sampai";

export type NotificationItem = {
  id: string;
  type: "order" | "rental_deadline" | "payment_deadline";
  productName: string;
  transaction: TransactionType;
  status?: OrderStatus; // untuk type "order"
  deadline?: string; // untuk type tenggat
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
  chats: ChatThread[];
  complaints: Complaint[];
  pendingReviews: PendingReview[];
  cart: CartItem[];
  wishlist: WishlistItem[];
};

const HOUR = 60 * 60 * 1000;
const at = (offsetMs: number) => new Date(Date.now() + offsetMs).toISOString();

function createDummyData(): NavbarData {
  return {
    notifications: [
      { id: "n1", type: "payment_deadline", productName: "Sony A7 IV", transaction: "sewa", amount: 900000, deadline: at(5 * HOUR), createdAt: at(-1 * HOUR), read: false, href: "/orders" },
      { id: "n2", type: "order", status: "diantar", productName: "Canon RF 24-70mm f/2.8L", transaction: "beli", createdAt: at(-2 * HOUR), read: false, href: "/orders" },
      { id: "n3", type: "rental_deadline", productName: "DJI RS 3 Gimbal", transaction: "sewa", deadline: at(30 * HOUR), createdAt: at(-5 * HOUR), read: false, href: "/orders" },
      { id: "n4", type: "order", status: "siap_diambil", productName: "Godox AD200 Pro", transaction: "sewa", createdAt: at(-26 * HOUR), read: true, href: "/orders" },
      { id: "n5", type: "order", status: "diproses", productName: "Fujifilm X-T5", transaction: "sewa", createdAt: at(-30 * HOUR), read: true, href: "/orders" },
      { id: "n6", type: "order", status: "sampai", productName: "SanDisk Extreme Pro 128GB", transaction: "beli", createdAt: at(-72 * HOUR), read: true, href: "/orders" },
    ],
    chats: [
      { id: "c1", storeName: "Lensa Jaya", productName: "Canon EOS R5", lastMessage: "Kameranya sudah siap, bisa diambil besok jam 10 ya kak.", updatedAt: at(-0.2 * HOUR), unread: 2, href: "/chat" },
      { id: "c2", storeName: "Foto Kita", productName: "Sony A7 IV", lastMessage: "Baik kak, untuk deposit bisa transfer dulu.", updatedAt: at(-3 * HOUR), unread: 1, href: "/chat" },
      { id: "c3", storeName: "Sinema Rent", lastMessage: "Terima kasih sudah menyewa di toko kami!", updatedAt: at(-50 * HOUR), unread: 0, href: "/chat" },
    ],
    complaints: [
      { id: "k1", orderCode: "SK-240915", productName: "Rode VideoMic NTG", issue: "Baterai mic tidak bisa diisi daya", status: "diproses", updatedAt: at(-4 * HOUR), unread: true, href: "/complaints" },
      { id: "k2", orderCode: "SK-240902", productName: "Tas Lowepro ProTactic 350", issue: "Resleting samping rusak", status: "selesai", updatedAt: at(-120 * HOUR), unread: false, href: "/complaints" },
    ],
    pendingReviews: [
      { id: "r1", productName: "SanDisk Extreme Pro 128GB", storeName: "Lensa Jaya", completedAt: at(-48 * HOUR), href: "/reviews" },
    ],
    cart: [
      { id: "ct1", productName: "Canon EOS R5", storeName: "Lensa Jaya", mode: "sewa", price: 350000, days: 2 },
      { id: "ct2", productName: "Manfrotto Befree Advanced", storeName: "Rental Cahaya", mode: "sewa", price: 50000, days: 2 },
      { id: "ct3", productName: "Baterai Canon LP-E6NH", storeName: "Foto Kita", mode: "beli", price: 1200000 },
    ],
    wishlist: [
      { id: "w1", productName: "Sony FE 70-200mm f/2.8 GM OSS", storeName: "Foto Kita", rentPricePerDay: 250000, href: "/catalog?q=Sony%20FE%2070-200mm" },
      { id: "w2", productName: "DJI Mini 4 Pro", storeName: "Vlog Studio", rentPricePerDay: 250000, sellPrice: 13500000, href: "/catalog?q=DJI%20Mini%204%20Pro" },
    ],
  };
}

export function useNavbarData(): NavbarData {
  // TODO: ganti dengan data dari API setelah endpoint notifikasi/chat/keranjang tersedia
  const [data] = useState(createDummyData);
  return data;
}

export const cartItemTotal = (item: CartItem) =>
  item.mode === "sewa" ? item.price * (item.days ?? 1) : item.price;
