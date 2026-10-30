import { apiFetch } from "@/lib/api";

export type Wilayah = { provinsi: string; kota: string[] }[];
export type Place = { lat: number; lng: number; label: string };

export const geoService = {
  // Daftar provinsi & kab/kota resmi; jarang berubah, jadi boleh di-cache lama
  wilayah: () =>
    apiFetch<Wilayah>("/geo/wilayah", { token: null, next: { revalidate: 86400 } }),

  // Dua endpoint di bawah wajib login (dipakai penjual saat menandai lokasi toko)
  search: (q: string) => apiFetch<Place | null>("/geo/search", { query: { q } }),

  reverse: (lat: number, lng: number) =>
    apiFetch<{ alamat: string } | null>("/geo/reverse", { query: { lat, lng } }),
};
