import { apiFetch } from "@/lib/api";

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
};

export type CreateSaleRequest = {
  product_id: string;
  shipping_address?: string;
  payment_method?: string;
};

export type RentalTransaction = {
  rental_transaction_id: string;
  tanggal_mulai: string;
  tanggal_selesai: string;
  total_harga: string;
  deposit_amount: string | null;
  status: "pending" | "confirmed" | "completed" | "cancelled";
};

export type SaleTransaction = {
  sale_transaction_id: string;
  total_harga: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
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
