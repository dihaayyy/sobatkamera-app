import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductForm from "@/components/store/ProductForm";
import { PageTitle, StatusBadge } from "@/components/store/StoreUI";
import { ApiError } from "@/lib/api";
import { getMyStoreOnServer, getServerToken, redirectIfUnauthorized } from "@/lib/server-auth";
import { productService } from "@/services/product.service";

export const metadata: Metadata = { title: "Edit Produk - SobatKamera" };

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const store = (await getMyStoreOnServer())!;

  let product;
  try {
    product = await productService.getById(id, { token: await getServerToken(), cache: "no-store" });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    redirectIfUnauthorized(error, `/store/products/${id}/edit`);
  }

  // Hanya pemilik produk yang boleh membuka form edit
  if (product.owner_id !== store.owner_id) notFound();

  const published = product.status === "published";

  return (
    <>
      <PageTitle
        title="Edit Produk"
        description={product.nama_kamera}
        action={
          <StatusBadge
            label={published ? "Tayang" : "Menunggu verifikasi"}
            tone={published ? "green" : "amber"}
          />
        }
      />
      <ProductForm mode="edit" defaultKota={store.kota} product={product} />
    </>
  );
}
