import { apiFetch } from "@/lib/api";
import type { Coordinates } from "@/lib/buyer-location";

export const PAYMENT_METHODS = [
  { value: "transfer_bank", label: "Transfer Bank" },
  { value: "e_wallet", label: "E-Wallet" },
  { value: "bayar_di_tempat", label: "Bayar di Tempat" },
] as const;

export type CreateRentalRequest = {
  product_id: string;
  tanggal_mulai: string; // YYYY-MM-DD
  tanggal_selesai: string; // YYYY-MM-DD
  payment_method?: string;
  buyer_location?: Coordinates; // wajib kalau toko membatasi jangkauan sewa
};

export type CreateSaleRequest = {
  product_id: string;
  shipping_address?: string;
  payment_method?: string;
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

export const transactionService = {
  createRental(data: CreateRentalRequest, token: string | null) {
    return apiFetch<RentalTransaction>("/rentals", {
      method: "POST",
      body: data,
      token,
    });
  },

  createSale(data: CreateSaleRequest, token: string | null) {
    return apiFetch<SaleTransaction>("/sales", {
      method: "POST",
      body: data,
      token,
    });
  },
};
