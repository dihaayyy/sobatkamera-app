# SobatKamera — Web App

Frontend **SobatKamera**, marketplace sewa dan jual-beli kamera. Pembeli bisa mencari kamera dari toko terdekat, menyewa per hari atau membeli, chat dengan penjual, dan mengelola pesanan. Penjual punya dashboard toko, dan admin memverifikasi produk.

Backend (Express + PostgreSQL): [dihaayyy/backend-sobatkamera](https://github.com/dihaayyy/backend-sobatkamera)

## Fitur

**Pembeli**
- Katalog dengan pencarian, filter kategori, filter sewa/beli, dan filter wilayah. Kalau lokasi dibagikan, katalog diurutkan dari toko terdekat dan bisa difilter ke toko yang jangkauan sewanya sampai ke pembeli.
- Halaman produk dengan pilihan tanggal sewa, rincian deposit, status jangkauan sewa, dan tombol "Chat Penjual".
- Halaman toko publik `/toko/[slug]` berisi profil, rating, dan produk toko.
- Keranjang untuk checkout banyak produk sekaligus (campuran sewa dan beli). Item yang harganya naik atau turun sejak ditambahkan diberi label, dan checkout ditolak kalau harga berubah tepat sebelum checkout.
- Pesanan saya, wishlist, ulasan, komplain, notifikasi, dan chat.
- Akun: registrasi dengan OTP, lupa password, profil, dan keamanan.

**Penjual** (`/store`)
- Aktivasi toko dan pemilihan lokasi di peta (Leaflet + OpenStreetMap).
- Kelola produk, pesanan (konfirmasi, pembayaran, pengiriman), ulasan, dan komplain.

**Admin** (`/admin/products`)
- Verifikasi, tolak, atau turunkan produk dengan alasan yang dikirim ke penjual.

## Tech stack

- **Next.js 16** (App Router) + **React 19** + TypeScript
- **Tailwind CSS 4**, Radix UI, lucide-react, sonner (toast)
- **TanStack Query**, khusus untuk data yang di-fetch dari browser (navbar dan chat dengan polling)
- **Leaflet / react-leaflet** untuk peta lokasi toko

### Pola data

- Halaman mengambil data di **Server Component**, lalu memanggil `router.refresh()` setelah mutasi. Halaman tidak memakai cache client sendiri, supaya tidak ada dua sumber data.
- TanStack Query hanya dipakai untuk navbar (keranjang, wishlist, notifikasi, polling 60 detik dari satu tempat) dan chat (polling percakapan dan pesan, infinite scroll).
- Token login disimpan di cookie `auth_token`, jadi Server Component bisa memanggil API atas nama user.
- Lokasi pembeli disimpan di cookie `lokasi_pembeli` (hanya di browser, tidak pernah disimpan di database), supaya halaman server bisa langsung menghitung jarak.

## Menjalankan secara lokal

Jalankan [backend](https://github.com/dihaayyy/backend-sobatkamera) lebih dulu, lalu:

```bash
npm install
# buat file .env berisi: NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api/v1
npm run dev                 # http://localhost:3000
```

Login admin memakai akun dari `npm run seed` di backend.

Peta memakai tile CARTO Voyager kalau `NEXT_PUBLIC_CARTO_KEY` diisi (key gratis dari [carto.com/basemaps/apikey](https://carto.com/basemaps/apikey/)). Tanpa key, peta otomatis memakai tile OpenStreetMap.

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Server development |
| `npm run build` / `npm start` | Build production lalu jalankan |
| `npx tsc --noEmit` | Cek tipe TypeScript |

### Troubleshooting

- **Halaman baru tampil tanpa style:** hentikan dev server, hapus folder `.next`, lalu jalankan lagi.
- **Windows: error "native bindings" dari Turbopack/SWC** (biasanya karena Smart App Control): jalankan dengan `npx next dev --webpack`.
