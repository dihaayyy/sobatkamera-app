import type { Metadata } from "next";
import StoreForm from "@/components/store/StoreForm";
import { PageTitle } from "@/components/store/StoreUI";
import { getMyStoreOnServer } from "@/lib/server-auth";

export const metadata: Metadata = { title: "Pengaturan Toko - SobatKamera" };

export default async function StoreSettingsPage() {
  const store = (await getMyStoreOnServer())!;

  return (
    <>
      <PageTitle
        title="Pengaturan Toko"
        description="Data ini tampil di produk dan dipakai pembeli untuk menghubungimu."
      />
      <div className="max-w-2xl rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
        <StoreForm mode="edit" store={store} />
        <p className="mt-6 border-t border-gray-200 pt-4 text-xs text-gray-500">
          Alamat toko di URL (<span className="font-mono">{store.slug}</span>) tidak
          berubah walaupun nama toko diganti, supaya link lama tetap berfungsi.
        </p>
      </div>
    </>
  );
}
