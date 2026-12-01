import type { ApiStore } from "@/types/store";
import type { PaginationMeta } from "@/types/product";
import type { ShippingStatus } from "@/services/transaction.service";

type ApiUserSummary = { user_id: string; name: string; fullname: string | null };

type ApiProductSummary = {
  product_id: string;
  nama_kamera: string;
  gambar: string | null;
};

export type ApiNotificationType =
  | "order"
  | "rental_deadline"
  | "payment_deadline"
  | "payment_expired"
  | "deposit_refunded"
  | "review_received"
  | "complaint_received"
  | "product_published"
  | "product_rejected"
  | "product_pending_review" // untuk admin
  | "new_order" // untuk penjual
  | "shipping_update"; // untuk pembeli: status paket kurir

export type ApiFulfillmentStatus = "diproses" | "siap_diambil" | "diantar" | "sampai";

// GET /notifications
export type ApiNotification = {
  notification_id: string;
  type: ApiNotificationType;
  transaction_type: "sewa" | "beli" | null; // null untuk notifikasi produk
  order_status: ApiFulfillmentStatus | null;
  deadline: string | null;
  amount: string | null;
  rating: number | null; // review_received
  note: string | null; // bisa untuk isi ulasan, masalah komplain, alasan produk ditolak, atau resi
  shipping_status?: ShippingStatus | null; // shipping_update
  is_read: boolean;
  created_at: string;
  rental_transaction_id: string | null;
  sale_transaction_id: string | null;
  product: ApiProductSummary;
};

export type ApiNotificationList = {
  notifications: ApiNotification[];
  unread_count: number;
};

export type ApiChatParticipant = ApiUserSummary & {
  store: { nama_toko: string; slug: string } | null;
};

// GET /chats
export type ApiConversation = {
  conversation_id: string;
  buyer_id: string; // yang memulai percakapan
  seller_id: string;
  last_message_at: string;
  other_user: ApiChatParticipant;
  product: ApiProductSummary | null;
  last_message: { content: string; sender_id: string; created_at: string } | null;
  unread_count: number;
};

export type ApiConversationList = {
  conversations: ApiConversation[];
  total_unread: number;
};

// GET /complaints/my-complaints
export type ApiComplaint = {
  complaint_id: string;
  issue: string;
  status: "menunggu" | "diproses" | "selesai";
  has_unread_update: boolean;
  updated_at: string;
  product: ApiProductSummary;
  rentalTransaction: { rental_transaction_id: string } | null;
  saleTransaction: { sale_transaction_id: string } | null;
};

export type ApiComplaintList = { complaints: ApiComplaint[] };

// GET /reviews/pending
export type ApiPendingReview = {
  product: ApiProductSummary & {
    owner: ApiUserSummary & { store: { nama_toko: string } | null };
  };
  transaction_type: "sewa" | "beli";
  transaction_id: string;
  transaction_date: string;
};

type ApiShopProduct = ApiProductSummary & {
  harga_sewa_per_hari: string | null;
  harga_jual: string | null;
  stok_sewa: number;
  stok_jual: number;
  status: "pending_verification" | "published" | "rejected";
  owner: ApiUserSummary;
};

// GET /cart
export type ApiCartItem = {
  cart_item_id: string;
  mode: "sewa" | "beli";
  rental_days: number | null;
  quantity: number; 
  price: number;
  price_at_add: number | null; // harga satuan saat ditambahkan - null untuk item lama
  subtotal: number; 
  stock: number; 
  is_available: boolean;
  exceeds_stock: boolean; 
  rental_reach: {
    radius_km: number;
    jarak_km: number | null; // null kalau toko tidak membatasi jangkauan sewa (belum menandai lokasi di peta).
    dalam_jangkauan_sewa: boolean | null; // null = lokasi pembeli belum diketahui
  } | null;
  product: ApiShopProduct & {
    owner: ApiUserSummary & {
      store: { nama_toko: string; slug: string; kota: string } | null;
    };
  };
};

// POST /cart (produk & mode yang sama akan diperbarui, bukan diduplikasi)
export type AddToCartRequest = {
  product_id: string;
  mode: "sewa" | "beli";
  rental_days?: number; // wajib untuk sewa
  quantity?: number; // beli: ditambahkan ke jumlah yang sudah ada di keranjang
  replace_quantity?: boolean; // true = jumlah diganti
};

export type ApiCart = {
  items: ApiCartItem[];
  total_items: number;
  subtotal: number;
};

// GET /wishlist
export type ApiWishlistItem = {
  wishlist_item_id: string;
  product: ApiShopProduct & {
    kategori: string | null;
    owner: ApiUserSummary & {
      // null untuk penjual lama yang belum mengaktifkan toko
      store: { nama_toko: string; kota: string } | null;
    };
    reviews: { rating: number }[];
  };
};

export type ApiWishlist = { items: ApiWishlistItem[] };

// GET /wishlist (halaman penuh, dengan pagination)
export type ApiWishlistPage = ApiWishlist & { meta: PaginationMeta };

// GET /me/summary: semua data navbar dalam satu request.
// Bagian yang gagal dimuat di backend bernilai null.
export type ApiNavbarSummary = {
  notifications: ApiNotificationList | null;
  conversations: ApiConversationList | null;
  complaints: ApiComplaintList | null;
  pending_reviews: ApiPendingReview[] | null;
  cart: ApiCart | null;
  wishlist: ApiWishlist | null;
  wishlist_ids: string[] | null;
  store: ApiStore | null; // Kalau null berarti user belum mengaktifkan toko
  active_orders: { rentals: number; sales: number; total: number } | null;
};
