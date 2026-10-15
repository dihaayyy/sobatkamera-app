import { apiFetch } from "@/lib/api";
import { getCategory } from "@/lib/categories";
import type {
  ApiProduct,
  ProductCardData,
  ProductListResponse,
} from "@/types/product";

export type ProductQuery = {
  page?: number;
  limit?: number;
  search?: string;
  kategori?: string;
  kota?: string;
  min_price_sewa?: number;
  max_price_sewa?: number;
  min_price_jual?: number;
  max_price_jual?: number;
};

type FetchOptions = {
  token?: string | null;
  cache?: RequestCache;
  revalidate?: number;
};

export const productService = {
  list(query: ProductQuery = {}, { token, cache, revalidate }: FetchOptions = {}) {
    return apiFetch<ProductListResponse>("/products", {
      query,
      token,
      cache,
      next: revalidate !== undefined ? { revalidate } : undefined,
    });
  },

  getById(id: string, { token, cache }: FetchOptions = {}) {
    return apiFetch<ApiProduct>(`/products/${encodeURIComponent(id)}`, {
      token,
      cache,
    });
  },
};

export const toNumber = (value: string | null) =>
  value === null ? undefined : Number(value);

export function averageRating(product: Pick<ApiProduct, "reviews">) {
  if (product.reviews.length === 0) return 0;
  const total = product.reviews.reduce((sum, review) => sum + review.rating, 0);
  return Math.round((total / product.reviews.length) * 10) / 10;
}

// Ubah data backend ke bentuk yang dipakai ProductCard
export function toCardData(product: ApiProduct): ProductCardData {
  return {
    id: product.product_id,
    name: product.nama_kamera,
    category: getCategory(product.kategori)?.label ?? "Lainnya",
    image: product.gambar ?? undefined,
    owner: product.owner.name,
    city: product.kota ?? undefined,
    rating: averageRating(product),
    reviewCount: product.reviews.length,
    rentPricePerDay:
      product.stok_sewa > 0 ? toNumber(product.harga_sewa_per_hari) : undefined,
    sellPrice: product.stok_jual > 0 ? toNumber(product.harga_jual) : undefined,
  };
}
