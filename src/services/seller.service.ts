import { apiFetch } from "@/lib/api";
import type {
  FulfillmentStatus,
  TransactionStatus,
} from "@/services/transaction.service";
import type {
  ComplaintStatus,
  DepositStatus,
  OwnerComplaintList,
  OwnerRentalList,
  OwnerReviewList,
  OwnerSaleList,
} from "@/types/seller";

type ListQuery = { page?: number; limit?: number };
type Token = string | null | undefined;

// Endpoint khusus penjual: pesanan, komplain, dan ulasan untuk produk miliknya.
// Token: diisi dari Server Component, di browser boleh dikosongkan karena dibaca dari cookie.
export const sellerService = {
  rentals: (query: ListQuery & { status?: TransactionStatus }, token: Token) =>
    apiFetch<OwnerRentalList>("/rentals/my-products-rentals", {
      query,
      token,
      cache: "no-store",
    }),

  sales: (query: ListQuery & { status?: TransactionStatus }, token: Token) =>
    apiFetch<OwnerSaleList>("/sales/my-products-sales", {
      query,
      token,
      cache: "no-store",
    }),

  complaints: (query: ListQuery & { status?: ComplaintStatus }, token: Token) =>
    apiFetch<OwnerComplaintList>("/complaints/my-products-complaints", {
      query,
      token,
      cache: "no-store",
    }),

  reviews: (query: ListQuery, token: Token) =>
    apiFetch<OwnerReviewList>("/reviews/my-products-reviews", {
      query,
      token,
      cache: "no-store",
    }),

  // --- Aksi (dipanggil dari browser) ---

  setOrderStatus: (type: "sewa" | "beli", id: string, status: TransactionStatus) =>
    apiFetch<unknown>(`/${type === "sewa" ? "rentals" : "sales"}/${encodeURIComponent(id)}/status`, {
      method: "PUT",
      body: { status },
    }),

  setFulfillment: (type: "sewa" | "beli", id: string, fulfillment_status: FulfillmentStatus) =>
    apiFetch<unknown>(
      `/${type === "sewa" ? "rentals" : "sales"}/${encodeURIComponent(id)}/fulfillment-status`,
      { method: "PUT", body: { fulfillment_status } }
    ),

  markPaid: (type: "sewa" | "beli", id: string) =>
    apiFetch<unknown>(
      `/${type === "sewa" ? "rentals" : "sales"}/${encodeURIComponent(id)}/payment`,
      { method: "PUT" }
    ),

  setDepositStatus: (id: string, deposit_status: DepositStatus) =>
    apiFetch<unknown>(`/rentals/${encodeURIComponent(id)}/deposit-status`, {
      method: "PUT",
      body: { deposit_status },
    }),

  respondComplaint: (id: string, status: ComplaintStatus, response?: string) =>
    apiFetch<unknown>(`/complaints/${encodeURIComponent(id)}/status`, {
      method: "PUT",
      body: { status, response },
    }),
};
