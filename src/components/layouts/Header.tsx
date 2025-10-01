import Link from "next/link";
import Image from "next/image";

export default function Header() {
  return (
    <header className="bg-white shadow-md fixed top-0 w-full z-50">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <Link href="/" className="flex items-center space-x-2">
          <Image
            src="/camera-logo.svg"
            alt="SobatKamera"
            width={40}
            height={40}
          />
          <span className="text-2xl font-bold text-gray-800">SobatKamera</span>
        </Link>

        <nav className="hidden md:flex space-x-8">
          <Link
            href="/"
            className="text-gray-600 hover:text-blue-600 transition-colors"
          >
            Beranda
          </Link>
          <Link
            href="/catalog"
            className="text-gray-600 hover:text-blue-600 transition-colors"
          >
            Katalog
          </Link>
          <Link
            href="/about"
            className="text-gray-600 hover:text-blue-600 transition-colors"
          >
            Tentang
          </Link>
          <Link
            href="/contact"
            className="text-gray-600 hover:text-blue-600 transition-colors"
          >
            Kontak
          </Link>
        </nav>

        <div className="flex items-center space-x-4">
          <Link
            href="/login"
            className="text-gray-600 hover:text-blue-600 transition-colors"
          >
            Masuk
          </Link>
          <Link
            href="/register"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Daftar
          </Link>
        </div>
      </div>
    </header>
  );
}
