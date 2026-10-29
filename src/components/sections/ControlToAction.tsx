import Link from "next/link";
import { Camera, Check } from "lucide-react";

const benefits = [
  "Daftar gratis",
  "Atur harga sewa & jual sendiri",
  "Produk diverifikasi admin",
];

export default function ControlToAction() {
  return (
    <section className="bg-white pb-20">
      <div className="container mx-auto px-4">
        <div className="relative overflow-hidden rounded-3xl bg-black px-6 py-12 text-white md:px-12 md:py-16">
          <Camera
            aria-hidden
            className="pointer-events-none absolute -right-10 -bottom-10 h-64 w-64 text-white/5 md:h-80 md:w-80"
          />

          <div className="relative max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wider text-gray-400">
              Jadi Mitra SobatKamera
            </p>
            <h2 className="mt-3 text-3xl md:text-4xl font-bold leading-tight">
              Punya kamera nganggur? Sewakan di SobatKamera.
            </h2>
            <p className="mt-4 text-lg text-gray-300">
              Ubah peralatan yang jarang terpakai jadi penghasilan tambahan.
              Unggah produkmu dan mulai terima pesanan dari pengguna di seluruh
              Indonesia.
            </p>

            <ul className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-x-6">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex items-center gap-2 text-sm">
                  <Check className="h-4 w-4 text-green-400" />
                  {benefit}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/store/activate"
                className="rounded-lg bg-white px-6 py-3 text-center font-medium text-black transition-colors hover:bg-gray-200"
              >
                Mulai Sewakan
              </Link>
              <Link
                href="#cara-kerja"
                className="rounded-lg border border-white/40 px-6 py-3 text-center font-medium text-white transition-colors hover:bg-white/10"
              >
                Pelajari Caranya
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
