import { formatDate, formatDateTime, formatRupiah } from "@/lib/format";
import { orderCode } from "@/lib/navbar-mappers";
import {
  isCodCourier,
  isOnlinePayment,
  type ApiShipment,
  type FulfillmentStatus,
  type TransactionStatus,
} from "@/services/transaction.service";
import type { ApiMyPurchase, ApiMyRental, ApiOrderProduct } from "@/types/order";
import type { DepositStatus } from "@/types/seller";

const DAY_MS = 24 * 60 * 60 * 1000;

export const ORDER_STATUS_BADGE: Record<
  TransactionStatus,
  { label: string; tone: "amber" | "blue" | "green" | "red" }
> = {
  pending: { label: "Menunggu konfirmasi", tone: "amber" },
  confirmed: { label: "Diproses", tone: "blue" },
  completed: { label: "Selesai", tone: "green" },
  cancelled: { label: "Dibatalkan", tone: "red" },
};

// Deposit dari sudut pandang penyewa
export const DEPOSIT_LABEL: Record<DepositStatus, string> = {
  pending: "dibayar bersama biaya sewa",
  paid: "ditahan toko, dikembalikan setelah barang kembali",
  refunded: "sudah dikembalikan",
};

export const depositLabel = (order: Pick<Order, "status" | "deposit">) =>
  order.deposit
    ? order.status === "completed" && order.deposit.status === "paid"
      ? "menunggu dikembalikan toko"
      : DEPOSIT_LABEL[order.deposit.status]
    : "";

export type Order = {
  type: "sewa" | "beli";
  id: string;
  product: ApiOrderProduct;
  status: TransactionStatus;
  fulfillment: FulfillmentStatus;
  paymentMethod: string | null;
  paymentDeadline: string | null;
  paidAt: string | null;
  createdAt: string;
  price: number; // biaya sewa / harga beli (x jumlah)
  quantity: number; // jumlah unit (beli); sewa 1
  // sewa
  period?: { start: string; end: string; days: number };
  deposit?: { amount: number; status: DepositStatus };
  // beli
  shippingAddress?: string | null;
  shipment?: ApiShipment | null; // paket kurir; null = ambil di toko
};

export const fromRental = (rental: ApiMyRental): Order => ({
  type: "sewa",
  id: rental.rental_transaction_id,
  product: rental.product,
  status: rental.status,
  fulfillment: rental.fulfillment_status,
  paymentMethod: rental.payment_method,
  paymentDeadline: rental.payment_deadline,
  paidAt: rental.paid_at,
  createdAt: rental.created_at,
  price: Number(rental.total_harga),
  quantity: 1,
  period: {
    start: rental.tanggal_mulai,
    end: rental.tanggal_selesai,
    days: Math.round(
      (new Date(rental.tanggal_selesai).getTime() - new Date(rental.tanggal_mulai).getTime()) /
        DAY_MS
    ),
  },
  deposit: rental.deposit_amount
    ? { amount: Number(rental.deposit_amount), status: rental.deposit_status }
    : undefined,
});

export const fromPurchase = (sale: ApiMyPurchase): Order => ({
  type: "beli",
  id: sale.sale_transaction_id,
  product: sale.product,
  status: sale.status,
  fulfillment: sale.fulfillment_status,
  paymentMethod: sale.payment_method,
  paymentDeadline: sale.payment_deadline,
  paidAt: sale.paid_at,
  createdAt: sale.created_at,
  price: Number(sale.total_harga),
  quantity: sale.quantity ?? 1,
  shippingAddress: sale.shipping_address,
  shipment: sale.shipment ?? null,
});

export const withQuantity = (name: string, quantity = 1) =>
  quantity > 1 ? `${name} ×${quantity}` : name;

export const packageUnits = (shipment: Pick<ApiShipment, "sales">) =>
  shipment.sales.reduce((sum, sale) => sum + (sale.quantity ?? 1), 0);

export const orderHref =(order: Pick<Order, "type" | "id">) =>
  `/orders/${order.type}/${encodeURIComponent(order.id)}`;

// Yang ditagih: biaya sewa + deposit, atau harga beli
export const amountDue = (order: Order) => order.price + (order.deposit?.amount ?? 0);

export { paymentMethodLabel } from "@/services/transaction.service";

export const canPayOnline = (order: Order, now: number) =>
  isOnlinePayment(order.paymentMethod) &&
  !order.paidAt &&
  (order.status === "pending" || order.status === "confirmed") &&
  order.paymentDeadline !== null &&
  new Date(order.paymentDeadline).getTime() > now;

// Status pembayaran; `warning` = pembeli masih perlu bertindak
export function paymentInfo(order: Order, now: number): { text: string; warning?: boolean } {
  const deadlinePassed =
    order.paymentDeadline !== null && new Date(order.paymentDeadline).getTime() < now;

  if (order.status === "cancelled") {
    return {
      text:
        !order.paidAt && deadlinePassed
          ? "Dibatalkan otomatis karena melewati batas pembayaran"
          : "Pesanan dibatalkan",
    };
  }
  if (isCodCourier(order.paymentMethod)) {
    if (order.paidAt) return { text: `COD lunas · ${formatDateTime(order.paidAt)}` };
    const due = order.shipment?.cod_amount ? ` ${formatRupiah(Number(order.shipment.cod_amount))}` : "";
    return { text: `Bayar${due} ke kurir saat paket sampai (COD)` };
  }
  if (order.paidAt) return { text: `Sudah dibayar · ${formatDateTime(order.paidAt)}` };
  if (!order.paymentDeadline) return { text: "Bayar langsung ke toko saat mengambil barang" };
  if (isOnlinePayment(order.paymentMethod)) {
    return {
      text: `Bayar online sebelum ${formatDateTime(order.paymentDeadline)}, pesanan dibatalkan otomatis setelahnya`,
      warning: true,
    };
  }
  return {
    text: `Bayar sebelum ${formatDateTime(order.paymentDeadline)}. Hubungi toko untuk instruksi pembayaran.`,
    warning: true,
  };
}

export function nextStepText(order: Order) {
  const store = order.product.owner.store;
  const { shipment } = order;
  if (shipment) {
    const resi = shipment.tracking_number ? ` (resi ${shipment.tracking_number})` : "";
    switch (shipment.status) {
      case "awaiting_confirmation":
        return "Menunggu toko menerima paketmu.";
      case "booked":
        return `Toko sudah menerima pesanan. Paket menunggu dijemput ${shipment.courier_name}${resi}.`;
      case "picked_up":
      case "in_transit":
        return `Paket dalam perjalanan bersama ${shipment.courier_name}${resi}.`;
      case "delivered":
        return order.status === "completed" ? null : "Paket sudah sampai di alamatmu.";
      case "returned":
        return "Paket dikembalikan ke toko, pesanan dibatalkan.";
      case "cancelled":
        return null;
    }
  }
  if (order.status === "pending") return "Menunggu toko mengonfirmasi pesananmu.";
  if (order.status === "completed" && order.deposit?.status === "paid") {
    return `Barang sudah kembali. Toko sedang memproses pengembalian deposit ${formatRupiah(order.deposit.amount)}.`;
  }
  if (order.status !== "confirmed") return null;

  switch (order.fulfillment) {
    case "diproses":
      return "Toko sedang menyiapkan barangmu.";
    case "siap_diambil":
      return store?.alamat
        ? `Barang siap diambil di ${store.alamat}, ${store.kota}.`
        : "Barang siap diambil di toko. Hubungi toko untuk alamat lengkapnya.";
    case "diantar":
      return "Barang sedang dalam perjalanan ke alamatmu.";
    case "sampai":
      return order.type === "sewa" && order.period
        ? `Barang sudah kamu terima. Kembalikan paling lambat ${formatDate(order.period.end)}.`
        : "Barang sudah kamu terima.";
  }
}

export function whatsappHref(order: Order) {
  const store = order.product.owner.store;
  if (!store?.no_whatsapp) return null;
  const text = `Halo ${store.nama_toko}, saya ingin menanyakan pesanan ${orderCode(order.id)} (${order.product.nama_kamera}).`;
  return `https://wa.me/${store.no_whatsapp}?text=${encodeURIComponent(text)}`;
}
