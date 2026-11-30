// Toko penjual (GET/POST/PUT /me/store)
export type ApiStore = {
  store_id: string;
  nama_toko: string;
  slug: string;
  // provinsi & koordinat null untuk toko lama yang belum melengkapi lokasi
  provinsi: string | null;
  kota: string;
  latitude: number | null;
  longitude: number | null;
  radius_sewa_km: number;
  alamat: string | null;
  kode_pos?: string | null; // asal pengiriman kurir
  deskripsi: string | null;
  no_whatsapp: string | null; // format 628xxx
  is_active: boolean;
  activated_at: string;
  updated_at: string;
  owner_id: string;
};

// Ringkasan toko yang ikut dikirim bersama data owner produk
export type ApiStoreSummary = Pick<
  ApiStore,
  "nama_toko" | "slug" | "provinsi" | "kota" | "latitude" | "longitude" | "radius_sewa_km"
>;

// GET /stores/:slug (halaman toko publik).
export type ApiPublicStore = ApiStoreSummary &
  Pick<ApiStore, "deskripsi" | "activated_at"> & {
    owner: { user_id: string; name: string; fullname: string | null };
    jarak_km: number | null;
    dalam_jangkauan_sewa: boolean | null;
    stats: {
      products: number;
      reviews: number;
      rating: number | null; // rata-rata dari semua ulasan produk toko
      completed_orders: number;
    };
  };

export type StoreInput = {
  nama_toko: string;
  provinsi: string;
  kota: string;
  latitude: number;
  longitude: number;
  radius_sewa_km?: number;
  alamat?: string;
  kode_pos?: string;
  deskripsi?: string;
  no_whatsapp?: string;
};

type ClearableField = "alamat" | "kode_pos" | "deskripsi" | "no_whatsapp";

// Saat update, null = kosongkan field opsional
export type StoreUpdateInput = Partial<
  Omit<StoreInput, ClearableField> & { [K in ClearableField]: string | null }
>;

// Lokasi toko sudah lengkap (provinsi + titik di peta)?
export const hasCompleteLocation = (store: ApiStore) =>
  store.provinsi !== null && store.latitude !== null && store.longitude !== null;
