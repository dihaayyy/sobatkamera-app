import { apiFetch } from "@/lib/api";
import type { TransactionStatus } from "@/services/transaction.service";

export type PaymentStatus = "pending" | "paid" | "expired";

export type ApiPayment = {
  payment_id: string;
  status: PaymentStatus;
  amount: string;
  invoice_url: string | null; // hanya ada selama masih bisa dibayar
  expires_at: string;
  paid_at: string | null;
  payment_channel: string | null;
  orders: {
    type: "sewa" | "beli";
    id: string;
    product: { product_id: string; nama_kamera: string; gambar: string | null };
    amount: string; // sewa: biaya sewa + deposit
    status: TransactionStatus;
    paid_at: string | null;
  }[];
};

export const paymentService = {
  get: (id: string, token: string | null) =>
    apiFetch<ApiPayment>(`/payments/${encodeURIComponent(id)}`, { token, cache: "no-store" }),

  pay: (type: "sewa" | "beli", orderId: string) =>
    apiFetch<{ payment_id: string; invoice_url: string }>("/payments/pay", {
      method: "POST",
      body: { type, order_id: orderId },
    }),
};
