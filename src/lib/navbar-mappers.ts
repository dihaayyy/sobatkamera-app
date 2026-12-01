// Ubah data mentah backend ke tipe yang dipakai komponen dropdown navbar.
import type {
  CartItem,
  ChatThread,
  Complaint,
  NotificationItem,
  PendingReview,
  WishlistItem,
} from "@/lib/navbar-data";
import type {
  ApiCartItem,
  ApiComplaint,
  ApiConversation,
  ApiNotification,
  ApiPendingReview,
  ApiWishlistItem,
} from "@/types/navbar-api";

const toNumber = (value: string | null) =>
  value === null ? undefined : Number(value);

// Kode pesanan pendek
export const orderCode = (transactionId: string) =>
  `SK-${transactionId.slice(-6).toUpperCase()}`;

// Notifikasi untuk penjual mengarah ke dashboard toko, sisanya ke pesanan pembeli
function notificationHref(item: ApiNotification) {
  switch (item.type) {
    case "review_received":
      return "/store/reviews";
    case "complaint_received":
      return "/store/complaints";
    case "product_published":
      return `/product/${item.product.product_id}`;
    case "product_rejected":
      return `/store/products/${item.product.product_id}/edit`;
    case "product_pending_review":
      return "/admin/products";
    case "new_order":
      return item.transaction_type === "beli" ? "/store/orders?type=beli" : "/store/orders";
    case "shipping_update":
      return item.sale_transaction_id ? `/orders/beli/${item.sale_transaction_id}` : "/orders?type=beli";
    case "deposit_refunded":
      return item.rental_transaction_id ? `/orders/sewa/${item.rental_transaction_id}` : "/orders";
    default:
      return "/orders";
  }
}

export function mapNotification(item: ApiNotification): NotificationItem {
  return {
    id: item.notification_id,
    type: item.type,
    productName: item.product.nama_kamera,
    transaction: item.transaction_type ?? undefined,
    status: item.order_status ?? undefined,
    deadline: item.deadline ?? undefined,
    amount: toNumber(item.amount),
    rating: item.rating ?? undefined,
    note: item.note ?? undefined,
    shippingStatus: item.shipping_status ?? undefined,
    createdAt: item.created_at,
    read: item.is_read,
    href: notificationHref(item),
  };
}

export function mapConversation(item: ApiConversation): ChatThread {
  const other = item.other_user;
  const otherIsSeller = other.user_id === item.seller_id;
  const personName = other.fullname || other.name;

  return {
    id: item.conversation_id,
    sellerId: item.seller_id,
    contactName: otherIsSeller ? (other.store?.nama_toko ?? personName) : personName,
    contactRole: otherIsSeller ? "penjual" : "pembeli",
    product: item.product
      ? {
          id: item.product.product_id,
          name: item.product.nama_kamera,
          image: item.product.gambar ?? undefined,
        }
      : undefined,
    lastMessage: item.last_message?.content ?? "Belum ada pesan",
    lastMessageMine: !!item.last_message && item.last_message.sender_id !== other.user_id,
    updatedAt: item.last_message?.created_at ?? item.last_message_at,
    unread: item.unread_count,
    href: `/chat?c=${item.conversation_id}`,
  };
}

export function mapComplaint(item: ApiComplaint): Complaint {
  const rentalId = item.rentalTransaction?.rental_transaction_id;
  const saleId = item.saleTransaction?.sale_transaction_id;
  const transactionId = rentalId ?? saleId ?? item.complaint_id;

  return {
    id: item.complaint_id,
    orderCode: orderCode(transactionId),
    productName: item.product.nama_kamera,
    issue: item.issue,
    status: item.status,
    updatedAt: item.updated_at,
    unread: item.has_unread_update,
    href: rentalId
      ? `/orders/sewa/${rentalId}#komplain`
      : saleId
        ? `/orders/beli/${saleId}#komplain`
        : "/orders",
  };
}

export function mapPendingReview(item: ApiPendingReview): PendingReview {
  return {
    id: item.transaction_id,
    productName: item.product.nama_kamera,
    storeName: item.product.owner.store?.nama_toko ?? item.product.owner.name,
    // Backend mengirim tanggal transaksi dibuat, bukan tanggal selesai
    completedAt: item.transaction_date,
    href: `/orders/${item.transaction_type}/${item.transaction_id}#ulasan`,
  };
}

export function mapCartItem(item: ApiCartItem): CartItem {
  return {
    id: item.cart_item_id,
    productName: item.product.nama_kamera,
    storeName: item.product.owner.store?.nama_toko ?? item.product.owner.name,
    mode: item.mode,
    price: item.price,
    days: item.rental_days ?? undefined,
    quantity: item.quantity ?? 1,
    image: item.product.gambar ?? undefined,
    available: item.is_available,
  };
}

export function mapWishlistItem(item: ApiWishlistItem): WishlistItem {
  const { product } = item;
  return {
    id: item.wishlist_item_id,
    productName: product.nama_kamera,
    storeName: product.owner.store?.nama_toko ?? product.owner.name,
    rentPricePerDay:
      product.stok_sewa > 0 ? toNumber(product.harga_sewa_per_hari) : undefined,
    sellPrice: product.stok_jual > 0 ? toNumber(product.harga_jual) : undefined,
    image: product.gambar ?? undefined,
    href: `/product/${product.product_id}`,
  };
}
