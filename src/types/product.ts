import type { ApiStoreSummary } from "@/types/store";

// Data yang dipakai komponen kartu produk
export type ProductCardData = {
  id: string;
  name: string;
  category: string;
  image?: string;
  owner: string;
  city?: string;
  // Hanya ada kalau lokasi pembeli diketahui
  distanceKm?: number;
  outOfRentalRange?: boolean;
  rating: number;
  reviewCount: number;
  rentPricePerDay?: number;
  sellPrice?: number;
};

export type ProductStatus = "pending_verification" | "published" | "rejected";

// Label & warna badge status verifikasi di dashboard toko & admin
export const PRODUCT_STATUS: Record<
  ProductStatus,
  { label: string; tone: "amber" | "green" | "red" }
> = {
  pending_verification: { label: "Menunggu verifikasi", tone: "amber" },
  published: { label: "Tayang", tone: "green" },
  rejected: { label: "Ditolak", tone: "red" },
};

// Data mentah dari backend (GET /products, GET /products/:id)
export type ApiReview = {
  review_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  user: { name: string; fullname: string | null };
};

export type ApiProduct = {
  product_id: string;
  nama_kamera: string;
  deskripsi: string | null;
  kategori: string | null;
  gambar: string | null;
  stok_sewa: number;
  stok_jual: number;
  // Prisma Decimal dikirim sebagai string
  harga_sewa_per_hari: string | null;
  harga_jual: string | null;
  // Untuk ongkir kurir (produk jual)
  berat_gram?: number;
  panjang_cm?: number | null;
  lebar_cm?: number | null;
  tinggi_cm?: number | null;
  status: ProductStatus;
  rejection_reason: string | null; // Alasan penolakan terakhir; tetap ada saat produk diajukan ulang (menunggu verifikasi)
  created_at: string;
  updated_at: string;
  owner_id: string;
  owner: {
    user_id: string;
    name: string;
    fullname: string | null;
    // null untuk owner yang belum punya toko
    store?: ApiStoreSummary | null;
  };
  reviews: ApiReview[];
  // Jarak ke toko & jangkauan sewa; null kalau lokasi pembeli/toko tidak diketahui
  jarak_km: number | null;
  dalam_jangkauan_sewa: boolean | null;
};

// GET /products/user/my-products: produk milik penjual yang login (tanpa data owner)
export type ApiMyProduct = Omit<
  ApiProduct,
  "owner" | "reviews" | "jarak_km" | "dalam_jangkauan_sewa"
> & {
  reviews: { rating: number }[];
};

export type MyProductListResponse = {
  products: ApiMyProduct[];
  meta: PaginationMeta;
};

// Body POST /products dan PUT /products/:id
export type ProductInput = {
  nama_kamera: string;
  kategori: string;
  deskripsi?: string;
  gambar?: string;
  stok_sewa: number;
  stok_jual: number;
  harga_sewa_per_hari?: number;
  harga_jual?: number;
  berat_gram?: number;
  panjang_cm?: number | null; // null = kosongkan
  lebar_cm?: number | null;
  tinggi_cm?: number | null;
};

// Nama yang ditampilkan sebagai penjual: nama toko, atau nama akun untuk data lama
export const sellerName = (owner: ApiProduct["owner"]) =>
  owner.store?.nama_toko ?? owner.name;

export const storeLocationLabel = (store: ApiStoreSummary | null | undefined) => {
  if (!store || store.kota === "-") return undefined;
  return store.provinsi ? `${store.kota}, ${store.provinsi}` : store.kota;
};

export type PaginationMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type ProductListResponse = {
  products: ApiProduct[];
  meta: PaginationMeta;
};
