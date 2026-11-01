import { apiFetch } from "@/lib/api";
import type { TransactionStatus } from "@/services/transaction.service";
import type {
  ApiMyComplaint,
  ApiMyOrderDetail,
  MyComplaintList,
  MyPurchaseList,
  MyRentalList,
  MyReviewList,
} from "@/types/order";
import type { ApiPendingReview } from "@/types/navbar-api";

type ListQuery = { page?: number; limit?: number; status?: TransactionStatus };
type Token = string | null | undefined;
type OrderType = "sewa" | "beli";

export const orderService = {
  rentals: (query: ListQuery, token: Token) =>
    apiFetch<MyRentalList>("/rentals/my-rentals", {
      query,
      token,
      cache: "no-store",
    }),

  purchases: (query: ListQuery, token: Token) =>
    apiFetch<MyPurchaseList>("/sales/my-purchases", {
      query,
      token,
      cache: "no-store",
    }),

  detail: (type: OrderType, id: string, token: Token) =>
    apiFetch<ApiMyOrderDetail>(`/me/orders/${type}/${encodeURIComponent(id)}`, {
      token,
      cache: "no-store",
    }),

  // Pembeli bisa membatalkan selama pesanan belum dikonfirmasi toko
  cancel: (type: OrderType, id: string) =>
    apiFetch<unknown>(
      `/${type === "sewa" ? "rentals" : "sales"}/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
      },
    ),

  createReview: (data: {
    product_id: string;
    rating: number;
    comment?: string;
  }) => apiFetch<unknown>("/reviews", { method: "POST", body: data }),

  // comment null = hapus komentar
  updateReview: (id: string, data: { rating: number; comment: string | null }) =>
    apiFetch<unknown>(`/reviews/${encodeURIComponent(id)}`, { method: "PUT", body: data }),

  deleteReview: (id: string) =>
    apiFetch<null>(`/reviews/${encodeURIComponent(id)}`, { method: "DELETE" }),

  myReviews: (query: { page?: number; limit?: number }, token: Token) =>
    apiFetch<MyReviewList>("/reviews/my-reviews", { query, token, cache: "no-store" }),

  pendingReviews: (token: Token) =>
    apiFetch<ApiPendingReview[]>("/reviews/pending", { token, cache: "no-store" }),

  myComplaints: (
    query: { page?: number; limit?: number; status?: ApiMyComplaint["status"] },
    token: Token
  ) =>
    apiFetch<MyComplaintList>("/complaints/my-complaints", { query, token, cache: "no-store" }),

  createComplaint: (
    type: OrderType,
    id: string,
    data: { issue: string; description?: string },
  ) =>
    apiFetch<unknown>("/complaints", {
      method: "POST",
      body: {
        ...(type === "sewa"
          ? { rental_transaction_id: id }
          : { sale_transaction_id: id }),
        ...data,
      },
    }),
};
