import { apiFetch } from "@/lib/api";
import type { Coordinates } from "@/lib/buyer-location";
import type { ApiPublicStore, ApiStore, StoreInput, StoreUpdateInput } from "@/types/store";

export const storeService = {
  // Publik: halaman /toko/[slug]
  getBySlug: (slug: string, buyer?: Coordinates | null) =>
    apiFetch<ApiPublicStore>(`/stores/${encodeURIComponent(slug)}`, {
      token: null,
      query: { lat: buyer?.lat, lng: buyer?.lng },
      cache: "no-store",
    }),

  // --- Toko milik user yang login ---

  // null = user belum mengaktifkan toko
  getMine: (token: string | null) =>
    apiFetch<ApiStore | null>("/me/store", { token, cache: "no-store" }),

  activate: (data: StoreInput, token?: string | null) =>
    apiFetch<ApiStore>("/me/store", { method: "POST", body: data, token }),

  update: (data: StoreUpdateInput, token?: string | null) =>
    apiFetch<ApiStore>("/me/store", { method: "PUT", body: data, token }),
};
