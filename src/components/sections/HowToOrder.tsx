import Link from "next/link";
import { ArrowRight, ShoppingBag, Store } from "lucide-react";

const tracks = [
  {
    icon: ShoppingBag,
    label: "Untuk Penyewa & Pembeli",
    steps: [
      {
        title: "Cari produk",
        description: "Telusuri lewat pencarian atau kategori, lalu bandingkan harga dan rating pemilik.",
      },
      {
        title: "Pilih sewa atau beli",
        description: "Untuk sewa, tentukan tanggal mulai dan selesai. Untuk beli, langsung masukkan ke keranjang.",
      },
      {
        title: "Bayar dengan aman",
        description: "Selesaikan pembayaran lewat SobatKamera, bukan transfer langsung ke pemilik.",
      },
      {
        title: "Terima barang & beri ulasan",
        description: "Ambil atau terima kiriman barang. Untuk sewa, kembalikan tepat waktu setelah selesai.",
      },
    ],
    cta: { href: "/catalog", label: "Mulai Cari Kamera" },
    dark: false,
  },
  {
    icon: Store,
    label: "Untuk Pemilik & Penjual",
    steps: [
      {
        title: "Daftar akun",
        description: "Buat akun dan lengkapi profil toko serta domisilimu.",
      },
      {
        title: "Unggah produk",
        description: "Tambahkan foto, deskripsi, harga sewa per hari dan/atau harga jual, serta stok.",
      },
      {
        title: "Tunggu verifikasi",
        description: "Admin mengecek produkmu. Setelah disetujui, produk langsung tampil di katalog.",
      },
      {
        title: "Terima pesanan",
        description: "Proses pesanan yang masuk dan dapatkan penghasilan dari peralatanmu.",
      },
    ],
    cta: { href: "/store/activate", label: "Mulai Jualan" },
    dark: true,
  },
];

export default function HowToOrder() {
  return (
    <section id="cara-kerja" className="scroll-mt-32 bg-white py-20 md:scroll-mt-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
            Cara Kerja SobatKamera
          </h2>
          <p className="mt-3 text-lg text-gray-600">
            Mau menyewa, membeli, atau justru menyewakan? Semuanya cukup empat
            langkah.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {tracks.map(({ icon: Icon, label, steps, cta, dark }) => (
            <div
              key={label}
              className={`flex flex-col rounded-2xl border p-6 md:p-8 ${
                dark
                  ? "border-black bg-black text-white"
                  : "border-gray-200 bg-gray-50 text-gray-900"
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                    dark ? "bg-white text-black" : "bg-black text-white"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="text-xl font-bold">{label}</h3>
              </div>

              <ol className="mt-8 flex-1 space-y-6">
                {steps.map((step, index) => (
                  <li key={step.title} className="flex gap-4">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold ${
                        dark ? "border-white/40" : "border-gray-900"
                      }`}
                    >
                      {index + 1}
                    </span>
                    <div>
                      <p className="font-semibold">{step.title}</p>
                      <p
                        className={`mt-1 text-sm leading-relaxed ${
                          dark ? "text-gray-300" : "text-gray-600"
                        }`}
                      >
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <Link
                href={cta.href}
                className={`mt-8 inline-flex items-center justify-center gap-2 self-start rounded-lg px-5 py-2.5 font-medium transition-colors ${
                  dark
                    ? "bg-white text-black hover:bg-gray-200"
                    : "bg-black text-white hover:bg-gray-800"
                }`}
              >
                {cta.label}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
