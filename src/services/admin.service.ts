import { apiFetch } from "@/lib/api";
import type { ApiProduct, ProductListResponse } from "@/types/product";

type Token = string | null | undefined;
export type ProductStatus = ApiProduct["status"];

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

  setProductStatus: (id: string, status: ProductStatus) =>
    apiFetch<unknown>(`/products/${encodeURIComponent(id)}/status`, {
      method: "PUT",
      body: { status },
    }),
};
