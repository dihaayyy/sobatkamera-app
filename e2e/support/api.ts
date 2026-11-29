// Helper untuk menyiapkan data lewat API backend (lebih cepat daripada lewat UI).
// Hanya dipakai untuk "Given"; langkah yang sedang diuji tetap dijalankan lewat browser.
import { API_URL } from "./env";

export type Session = {
  token: string;
  user: { user_id: string; name: string; email: string; role: "USER" | "ADMIN" };
};

const call = async <T>(path: string, init: { method?: string; body?: unknown; token?: string } = {}) => {
  const response = await fetch(`${API_URL}${path}`, {
    method: init.method ?? "GET",
    headers: {
      ...(init.body !== undefined && { "Content-Type": "application/json" }),
      ...(init.token && { Authorization: `Bearer ${init.token}` }),
    },
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
  });
  const json = await response.json().catch(() => null);
  if (!response.ok || !json?.status) {
    throw new Error(`${init.method ?? "GET"} ${path} -> ${response.status}: ${JSON.stringify(json)}`);
  }
  return json.data as T;
};

export const apiLogin = (email: string, password: string) =>
  call<Session>("/auth/login", { method: "POST", body: { email, password } });

// Toko di Bandung (koordinat Jl. Braga), jangkauan sewa 25 km
export const STORE_LOCATION = { lat: -6.9175, lng: 107.6191 };
// Pembeli ± 1 km dari toko, masih dalam jangkauan sewa
export const BUYER_NEARBY = { lat: -6.9147, lng: 107.6098 };

export const apiActivateStore = (token: string, namaToko: string) =>
  call<{ slug: string }>("/me/store", {
    method: "POST",
    token,
    body: {
      nama_toko: namaToko,
      provinsi: "Jawa Barat",
      kota: "Kota Bandung",
      latitude: STORE_LOCATION.lat,
      longitude: STORE_LOCATION.lng,
      radius_sewa_km: 25,
      alamat: "Jl. Braga No. 99, Sumur Bandung",
    },
  });

export type ProductSeed = {
  nama_kamera: string;
  harga_sewa_per_hari?: number;
  stok_sewa?: number;
  harga_jual?: number;
  stok_jual?: number;
};

export const apiCreateProduct = (token: string, product: ProductSeed) =>
  call<{ product_id: string }>("/products", {
    method: "POST",
    token,
    body: {
      kategori: "kamera",
      deskripsi: "Unit E2E, kondisi mulus, lengkap dengan baterai dan charger.",
      stok_sewa: 0,
      stok_jual: 0,
      ...product,
    },
  });

export const apiSetProductStatus = (adminToken: string, productId: string, status: "published") =>
  call(`/products/${productId}/status`, { method: "PUT", token: adminToken, body: { status } });
