import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BadgeCheck, Store, Wallet } from "lucide-react";
import Header from "@/components/layouts/Header";
import Footer from "@/components/layouts/Footer";
import StoreForm from "@/components/store/StoreForm";
import { getMyStoreOnServer } from "@/lib/server-auth";

export const metadata: Metadata = {
  title: "Aktifkan Toko - SobatKamera",
};

const BENEFITS = [
  { icon: Wallet, text: "Atur sendiri harga sewa dan harga jual" },
  { icon: BadgeCheck, text: "Produk diverifikasi admin sebelum tayang" },
  { icon: Store, text: "Kelola produk & pesanan dari satu dashboard" },
];

export default async function ActivateStorePage() {
  // Toko sudah aktif: langsung ke dashboard
  if (await getMyStoreOnServer()) redirect("/store");

  return (
    <>
      <Header />
      <main className="bg-gray-50 pt-36 pb-20 md:pt-24">
        <div className="container mx-auto grid max-w-5xl gap-10 px-4 lg:grid-cols-[1fr_1.2fr]">
          <div className="pt-6">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-black text-white">
              <Store className="h-7 w-7" />
            </span>
            <h1 className="mt-5 text-3xl font-bold text-gray-900">
              Buka tokomu di SobatKamera
            </h1>
            <p className="mt-3 text-gray-600">
              Isi data toko sekali saja. Setelah aktif, kamu bisa langsung
              menambahkan kamera dan peralatan untuk disewakan atau dijual.
            </p>
            <ul className="mt-8 space-y-4">
              {BENEFITS.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3 text-gray-700">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-gray-900 ring-1 ring-gray-200">
                    <Icon className="h-4 w-4" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <StoreForm mode="activate" />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
