import { apiFetch } from "@/lib/api";
import type { ProductListResponse, ProductStatus } from "@/types/product";

type Token = string | null | undefined;
export type { ProductStatus };

export type ProductDecision =
  | { status: "published" }
  | { status: "rejected"; rejection_reason: string };

// Endpoint khusus admin. Backend memeriksa role ADMIN dari token di setiap request.
export const adminService = {
  // GET /products dengan token admin: produk semua status (bukan hanya yang tayang)
  products: (
    query: { page?: number; limit?: number; status?: ProductStatus },
    token: Token
  ) =>
    apiFetch<ProductListResponse>("/products", {
      query,
      token,
      cache: "no-store",
    }),

  // --- Aksi (dipanggil dari browser) ---

  setProductStatus: (id: string, decision: ProductDecision) =>
    apiFetch<unknown>(`/products/${encodeURIComponent(id)}/status`, {
      method: "PUT",
      body: decision,
    }),
};
