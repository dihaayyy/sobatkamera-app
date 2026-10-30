import { apiFetch } from "@/lib/api";
import type { TransactionStatus } from "@/services/transaction.service";
import type { MyPurchaseList, MyRentalList } from "@/types/order";

type ListQuery = { page?: number; limit?: number; status?: TransactionStatus };
type Token = string | null | undefined;

export const orderService = {
  rentals: (query: ListQuery, token: Token) =>
    apiFetch<MyRentalList>("/rentals/my-rentals", { query, token, cache: "no-store" }),

  purchases: (query: ListQuery, token: Token) =>
    apiFetch<MyPurchaseList>("/sales/my-purchases", { query, token, cache: "no-store" }),

  // Pembeli hanya bisa membatalkan selama pesanan belum dikonfirmasi toko
  cancel: (type: "sewa" | "beli", id: string) =>
    apiFetch<unknown>(`/${type === "sewa" ? "rentals" : "sales"}/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
};
