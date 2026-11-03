import Link from "next/link";
import { FaFacebook, FaInstagram, FaTwitter, FaWhatsapp } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <h3 className="text-2xl font-bold">SobatKamera</h3>
            <p className="text-gray-300">
              Platform rental dan jual beli kamera terpercaya untuk kebutuhan fotografi dan
              videografi Anda.
            </p>
            <div className="flex space-x-4">
              <FaFacebook className="text-2xl hover:text-blue-500 cursor-pointer" />
              <FaInstagram className="text-2xl hover:text-pink-500 cursor-pointer" />
              <FaTwitter className="text-2xl hover:text-blue-400 cursor-pointer" />
              <FaWhatsapp className="text-2xl hover:text-green-500 cursor-pointer" />
            </div>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4">Layanan</h4>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/catalog"
                  className="text-gray-300 hover:text-white"
                >
                  Katalog Kamera
                </Link>
              </li>
              <li>
                <Link href="/lenses" className="text-gray-300 hover:text-white">
                  Lensa
                </Link>
              </li>
              <li>
                <Link
                  href="/accessories"
                  className="text-gray-300 hover:text-white"
                >
                  Aksesoris
                </Link>
              </li>
              <li>
                <Link
                  href="/packages"
                  className="text-gray-300 hover:text-white"
                >
                  Paket Lengkap
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4">Bantuan</h4>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/how-it-works"
                  className="text-gray-300 hover:text-white"
                >
                  Cara Kerja
                </Link>
              </li>
              <li>
                <Link href="/faq" className="text-gray-300 hover:text-white">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-gray-300 hover:text-white">
                  Syarat & Ketentuan
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="text-gray-300 hover:text-white"
                >
                  Kebijakan Privasi
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4">Kontak</h4>
            <ul className="space-y-2 text-gray-300">
              <li>📍 Jl. Sudirman No. 123, Jakarta</li>
              <li>📞 +62 21 1234 5678</li>
              <li>✉️ info@sobatkamera.com</li>
              <li>🕒 Senin - Minggu: 09:00 - 21:00</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-12 pt-8 text-center text-gray-300">
          <p>
            &copy; {new Date().getFullYear()} SobatKamera. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
