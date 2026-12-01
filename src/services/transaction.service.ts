import { apiFetch } from "@/lib/api";
import type { Coordinates } from "@/lib/buyer-location";

export const ONLINE_PAYMENT_METHOD = "xendit";

// Pilihan saat memesan
export const PAYMENT_METHODS = [
  { value: ONLINE_PAYMENT_METHOD, label: "Bayar Online (VA, e-wallet, QRIS)" },
  { value: "bayar_di_tempat", label: "Bayar saat Ambil di Toko" },
] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number]["value"];

// Khusus checkout dengan kurir: dibayar ke kurir saat paket sampai
export const COD_PAYMENT_METHOD = {
  value: "cod_kurir",
  label: "COD (Bayar ke Kurir saat Paket Sampai)",
} as const;
export type CheckoutPaymentMethod = PaymentMethod | typeof COD_PAYMENT_METHOD.value;

// Pesanan lama masih bisa memakai metode manual yang dikonfirmasi penjual
const LEGACY_PAYMENT_METHODS: Record<string, string> = {
  transfer_bank: "Transfer Bank",
  e_wallet: "E-Wallet",
};

export const paymentMethodLabel = (value: string | null) =>
  value === null
    ? undefined
    : value === COD_PAYMENT_METHOD.value
      ? COD_PAYMENT_METHOD.label
      : (PAYMENT_METHODS.find((method) => method.value === value)?.label ??
        LEGACY_PAYMENT_METHODS[value]);

export const isOnlinePayment = (value: string | null) => value === ONLINE_PAYMENT_METHOD;
export const isCodCourier = (value: string | null) => value === COD_PAYMENT_METHOD.value;

export type CreateRentalRequest = {
  product_id: string;
  tanggal_mulai: string; // YYYY-MM-DD
  tanggal_selesai: string; // YYYY-MM-DD
  payment_method: PaymentMethod;
  buyer_location?: Coordinates; // wajib kalau toko membatasi jangkauan sewa
};

export type CreateSaleRequest = {
  product_id: string;
  shipping_address?: string;
  payment_method: PaymentMethod;
};

export type TransactionStatus = "pending" | "confirmed" | "completed" | "cancelled";
export type FulfillmentStatus = "diproses" | "siap_diambil" | "diantar" | "sampai";

// Field pembayaran & pengiriman yang sama di transaksi sewa dan beli
type TransactionProgress = {
  status: TransactionStatus;
  fulfillment_status: FulfillmentStatus;
  payment_method: string | null;
  payment_deadline: string | null; // null untuk bayar di tempat
  paid_at: string | null;
  created_at: string;
};

export type RentalTransaction = TransactionProgress & {
  rental_transaction_id: string;
  tanggal_mulai: string;
  tanggal_selesai: string;
  total_harga: string;
  deposit_amount: string | null;
};

export type SaleTransaction = TransactionProgress & {
  sale_transaction_id: string;
  quantity?: number;
  total_harga: string; // harga satuan x quantity
  shipping_method?: ShippingMethod;
  shipping_address: string | null;
  shipment_id?: string | null;
};

// ---- Pengiriman kurir (produk jual) ----
export type ShippingMethod = "PICKUP" | "COURIER";
export type ShippingStatus =
  | "awaiting_confirmation"
  | "booked"
  | "picked_up"
  | "in_transit"
  | "delivered"
  | "returned"
  | "cancelled";

// Paket kurir sebuah pesanan beli (satu paket per toko per checkout)
export type ApiShipment = {
  shipment_id: string;
  provider: string; // "mock" = simulasi
  status: ShippingStatus;
  courier_code: string;
  courier_name: string;
  courier_service: string;
  courier_service_name: string;
  etd: string | null;
  shipping_cost: string;
  weight_gram: number;
  is_cod: boolean;
  cod_amount: string | null;
  cod_remitted_at: string | null;
  tracking_number: string | null;
  destination_address: string;
  destination_postal_code: string;
  created_at: string;
  sales: {
    sale_transaction_id: string;
    status: TransactionStatus;
    quantity: number;
    total_harga: string; // harga satuan x quantity
    product: { product_id: string; nama_kamera: string; gambar: string | null };
  }[];
  // Hanya di detail pesanan pembeli
  events?: { event_id: string; status: string; description: string | null; occurred_at: string }[];
};

export const SHIPPING_STATUS_LABEL: Record<ShippingStatus, string> = {
  awaiting_confirmation: "Menunggu diterima toko",
  booked: "Menunggu dijemput kurir",
  picked_up: "Dijemput kurir",
  in_transit: "Dalam perjalanan",
  delivered: "Sudah sampai",
  returned: "Dikembalikan ke toko",
  cancelled: "Dibatalkan",
};

export type OnlinePaymentStart = { payment_id: string; invoice_url: string | null };

export const transactionService = {
  createRental(data: CreateRentalRequest, token: string | null) {
    return apiFetch<RentalTransaction & { payment: OnlinePaymentStart | null }>("/rentals", {
      method: "POST",
      body: data,
      token,
    });
  },

  createSale(data: CreateSaleRequest, token: string | null) {
    return apiFetch<SaleTransaction & { payment: OnlinePaymentStart | null }>("/sales", {
      method: "POST",
      body: data,
      token,
    });
  },
};
