import { apiFetch } from "@/lib/api";
import type { Coordinates } from "@/lib/buyer-location";

export const ONLINE_PAYMENT_METHOD = "xendit";

// Pilihan saat memesan
export const PAYMENT_METHODS = [
  { value: ONLINE_PAYMENT_METHOD, label: "Bayar Online (VA, e-wallet, QRIS)" },
  { value: "bayar_di_tempat", label: "Bayar di Tempat" },
] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number]["value"];

// Pesanan lama masih bisa memakai metode manual yang dikonfirmasi penjual
const LEGACY_PAYMENT_METHODS: Record<string, string> = {
  transfer_bank: "Transfer Bank",
  e_wallet: "E-Wallet",
};

export const paymentMethodLabel = (value: string | null) =>
  value === null
    ? undefined
    : (PAYMENT_METHODS.find((method) => method.value === value)?.label ??
      LEGACY_PAYMENT_METHODS[value]);

export const isOnlinePayment = (value: string | null) => value === ONLINE_PAYMENT_METHOD;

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
  total_harga: string;
  shipping_address: string | null;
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
