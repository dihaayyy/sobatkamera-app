// Lokasi pembeli disimpan di cookie supaya halaman server (katalog, detail produk)
// bisa langsung mengurutkan/menghitung jarak tanpa meminta izin lokasi di setiap halaman.
// Hanya disimpan di browser pembeli, tidak pernah disimpan di database.
export const BUYER_LOCATION_COOKIE = "lokasi_pembeli";
const MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

export type Coordinates = { lat: number; lng: number };

export function parseBuyerLocation(value: string | undefined): Coordinates | null {
  if (!value) return null;
  const [lat, lng] = decodeURIComponent(value).split(",").map(Number);
  const valid =
    Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
  return valid ? { lat, lng } : null;
}

export function saveBuyerLocation({ lat, lng }: Coordinates) {
  const value = `${lat.toFixed(4)},${lng.toFixed(4)}`;
  document.cookie = `${BUYER_LOCATION_COOKIE}=${encodeURIComponent(value)}; path=/; max-age=${MAX_AGE_SECONDS}; samesite=lax`;
}

export function clearBuyerLocation() {
  document.cookie = `${BUYER_LOCATION_COOKIE}=; path=/; max-age=0; samesite=lax`;
}

// Minta lokasi dari browser; pesan error sudah dalam bahasa Indonesia
export function requestCurrentPosition(): Promise<Coordinates> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("Browser ini tidak mendukung deteksi lokasi."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) =>
        resolve({ lat: position.coords.latitude, lng: position.coords.longitude }),
      (error) =>
        reject(
          new Error(
            error.code === error.PERMISSION_DENIED
              ? "Izin lokasi ditolak. Aktifkan izin lokasi di pengaturan browser."
              : "Lokasimu tidak bisa dideteksi. Coba lagi sebentar."
          )
        ),
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 5 * 60_000 }
    );
  });
}

// 0.8 -> "800 m", 12.34 -> "12,3 km"
export function formatDistance(km: number) {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toLocaleString("id-ID", { maximumFractionDigits: 1 })} km`;
}
