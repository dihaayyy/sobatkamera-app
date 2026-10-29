import type { Metadata } from "next";
import ProductForm from "@/components/store/ProductForm";
import { PageTitle } from "@/components/store/StoreUI";
import { FormAlert } from "@/components/ui/form-field";
import { getMyStoreOnServer } from "@/lib/server-auth";

export const metadata: Metadata = { title: "Tambah Produk - SobatKamera" };

export default async function NewProductPage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string }>;
}) {
  const { welcome } = await searchParams;
  // Layout sudah memastikan toko ada
  const store = (await getMyStoreOnServer())!;

  return (
    <>
      <PageTitle title="Tambah Produk" description="Isi detail kamera atau peralatan yang ingin kamu tawarkan." />
      {welcome && (
        <FormAlert variant="success">
          Toko <strong>{store.nama_toko}</strong> berhasil diaktifkan! Yuk tambahkan produk pertamamu.
        </FormAlert>
      )}
      <ProductForm mode="create" defaultKota={store.kota} />
    </>
  );
}
