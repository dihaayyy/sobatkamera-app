// Toko penjual (GET/POST/PUT /me/store)
export type ApiStore = {
  store_id: string;
  nama_toko: string;
  slug: string;
  kota: string;
  alamat: string | null;
  deskripsi: string | null;
  no_whatsapp: string | null; // format 628xxx
  is_active: boolean;
  activated_at: string;
  updated_at: string;
  owner_id: string;
};

// Ringkasan toko yang ikut dikirim bersama data owner produk
export type ApiStoreSummary = Pick<ApiStore, "nama_toko" | "slug" | "kota">;

export type StoreInput = {
  nama_toko: string;
  kota: string;
  alamat?: string;
  deskripsi?: string;
  no_whatsapp?: string;
};

// Saat update, null = kosongkan field opsional
export type StoreUpdateInput = Partial<{
  [K in keyof StoreInput]: K extends "nama_toko" | "kota"
    ? string
    : string | null;
}>;
