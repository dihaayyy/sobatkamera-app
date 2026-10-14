import { BadgeCheck, MessageSquareText, ShieldCheck, Store } from "lucide-react";

export default function FeaturesSection() {
  const features = [
    {
      icon: ShieldCheck,
      title: "Produk Diverifikasi Admin",
      description:
        "Setiap produk dicek tim kami sebelum tayang, jadi yang kamu lihat sesuai dengan barang aslinya.",
    },
    {
      icon: MessageSquareText,
      title: "Ulasan Asli",
      description:
        "Ulasan hanya bisa ditulis oleh penyewa atau pembeli yang benar-benar sudah bertransaksi.",
    },
    {
      icon: BadgeCheck,
      title: "Pembayaran Aman",
      description:
        "Pembayaran diproses lewat SobatKamera, bukan transfer langsung ke pemilik barang.",
    },
    {
      icon: Store,
      title: "Pemilik Transparan",
      description:
        "Nama toko, domisili, dan rating pemilik selalu terlihat sebelum kamu memesan.",
    },
  ];

  return (
    <section className="bg-gray-50 py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
            Kenapa SobatKamera?
          </h2>
          <p className="mt-3 text-lg text-gray-600">
            Sewa dan beli dari sesama pengguna, tanpa rasa khawatir.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-2xl border border-gray-200 bg-white p-6"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-black text-white">
                <Icon className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-lg font-semibold text-gray-900">
                {title}
              </h3>
              <p className="mt-2 text-gray-600 leading-relaxed">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
