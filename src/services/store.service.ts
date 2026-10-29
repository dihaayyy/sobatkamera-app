import { apiFetch } from "@/lib/api";
import type { ApiStore, StoreInput, StoreUpdateInput } from "@/types/store";

// Semua endpoint ini wajib login
export const storeService = {
  // null = user belum mengaktifkan toko
  getMine: (token: string | null) =>
    apiFetch<ApiStore | null>("/me/store", { token, cache: "no-store" }),

  activate: (data: StoreInput, token?: string | null) =>
    apiFetch<ApiStore>("/me/store", { method: "POST", body: data, token }),

  update: (data: StoreUpdateInput, token?: string | null) =>
    apiFetch<ApiStore>("/me/store", { method: "PUT", body: data, token }),
};
