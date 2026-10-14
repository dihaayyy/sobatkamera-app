import Image from "next/image";
import Link from "next/link";

export default function HeroSection() {
  return (
    <section className="bg-white pt-32 md:pt-20 scroll-smooth">
      <div className="container mx-auto px-4 pt-16 pb-12 text-center">
        <h1 className="text-gray-900 text-4xl md:text-6xl font-bold leading-tight">
          Sewa dan Jual Beli Kamera dengan Mudah.
        </h1>

        <p className="mt-4 text-lg md:text-xl text-gray-900 leading-relaxed max-w-3xl mx-auto">
          Dapatkan Kamera dan peralatannya untuk keperluan anda, Baik itu DSLR
          atau Mirrorless. Semua tersedia dalam harga terjangkau.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4 sm:gap-20">
          <Link
            href="/catalog"
            className="bg-black text-white px-6 py-3 rounded-lg text-lg hover:bg-gray-800 transition-colors text-center"
          >
            Lihat Katalog
          </Link>
          <Link
            href="#cara-kerja"
            className="border border-gray-900 text-gray-900 px-6 py-3 rounded-lg text-lg hover:bg-gray-100 transition-colors text-center"
          >
            Selengkapnya
          </Link>
        </div>
      </div>

      <div className="relative w-full">
        <Image
          src="/hero-gear.jpg"
          alt="Koleksi kamera, lensa, dan aksesoris"
          width={1920}
          height={840}
          priority
          className="w-full h-auto object-cover"
        />
      </div>
    </section>
  );
}
