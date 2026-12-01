import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, MapPin, Truck } from "lucide-react";
import StoreForm from "@/components/store/StoreForm";
import { PageTitle } from "@/components/store/StoreUI";
import { requireMyStore } from "@/lib/server-auth";

export const metadata: Metadata = { title: "Pengaturan Toko - SobatKamera" };

export default async function StoreSettingsPage() {
  const store = await requireMyStore();
  const publicPath = `/toko/${encodeURIComponent(store.slug)}`;

  return (
    <>
      <PageTitle
        title="Pengaturan Toko"
        description="Data ini tampil di produk dan dipakai pembeli untuk menghubungimu."
      />
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
          <StoreForm mode="edit" store={store} />
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <section className="rounded-2xl border border-gray-200 bg-white p-5 text-sm">
            <h2 className="font-semibold text-gray-900">Halaman tokomu</h2>
            <p className="mt-2 break-all font-mono text-xs text-gray-600">{publicPath}</p>
            <p className="mt-2 text-xs text-gray-500">
              Alamat ini tidak berubah walaupun nama toko diganti, supaya link lama tetap berfungsi.
            </p>
            <Link
              href={publicPath}
              className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-lg border border-gray-300 px-3 font-medium text-gray-900 hover:border-gray-900"
            >
              <ExternalLink className="h-4 w-4" />
              Lihat halaman toko
            </Link>
          </section>

          <section className="space-y-3 rounded-2xl border border-gray-200 bg-white p-5 text-sm text-gray-600">
            <h2 className="font-semibold text-gray-900">Dipakai untuk apa?</h2>
            <p className="flex gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
              <span>
                <span className="font-medium text-gray-900">Titik lokasi & jangkauan sewa</span>: katalog
                diurutkan dari toko terdekat, dan hanya pembeli di dalam jangkauan yang bisa menyewa.
              </span>
            </p>
            <p className="flex gap-2">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
              <span>
                <span className="font-medium text-gray-900">Kode pos & titik lokasi</span>: asal
                pengiriman untuk menghitung ongkir saat pembeli memilih kirim via kurir.
              </span>
            </p>
          </section>
        </aside>
      </div>
    </>
  );
}
