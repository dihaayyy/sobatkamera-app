// Data yang dipakai komponen kartu produk
export type ProductCardData = {
  id: string;
  name: string;
  category: string;
  image?: string;
  owner: string;
  city?: string;
  rating: number;
  reviewCount: number;
  rentPricePerDay?: number;
  sellPrice?: number;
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
  kota: string | null;
  stok_sewa: number;
  stok_jual: number;
  // Prisma Decimal dikirim sebagai string
  harga_sewa_per_hari: string | null;
  harga_jual: string | null;
  status: "pending_verification" | "published";
  created_at: string;
  updated_at: string;
  owner_id: string;
  owner: { user_id: string; name: string; fullname: string | null };
  reviews: ApiReview[];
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
