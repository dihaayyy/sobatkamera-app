import Image from "next/image";
import Link from "next/link";

export default function HeroSection() {
  return (
    <section className="bg-gradient-to-r from-blue-600 to-purple-700 text-white pt-20">
      <div className="container mx-auto px-4 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <h1 className="text-5xl md:text-6xl font-bold leading-tight">
              Sewa Kamera
              <span className="text-yellow-400"> Profesional</span>
              <br />
              dengan Mudah
            </h1>

            <p className="text-xl text-gray-200 leading-relaxed">
              Dapatkan kamera berkualitas tinggi untuk keperluan fotografi dan
              videografi Anda. Dari DSLR hingga mirrorless, semua tersedia
              dengan harga terjangkau.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/catalog"
                className="bg-yellow-400 text-gray-900 px-8 py-4 rounded-lg font-semibold hover:bg-yellow-300 transition-colors text-center"
              >
                Lihat Katalog
              </Link>
              <Link
                href="/how-it-works"
                className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold hover:bg-white hover:text-gray-900 transition-colors text-center"
              >
                Cara Kerja
              </Link>
            </div>
          </div>

          <div className="relative">
            <Image
              src="/hero-camera.jpg"
              alt="Professional Camera"
              width={600}
              height={400}
              className="rounded-lg shadow-2xl"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
