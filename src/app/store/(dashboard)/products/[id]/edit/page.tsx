import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CircleX } from "lucide-react";
import { PRODUCT_STATUS } from "@/types/product";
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

  const statusInfo = PRODUCT_STATUS[product.status];

  return (
    <>
      <PageTitle
        title="Edit Produk"
        description={product.nama_kamera}
        action={<StatusBadge label={statusInfo.label} tone={statusInfo.tone} />}
      />
      {product.status === "rejected" && product.rejection_reason && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <CircleX className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">Produk ini ditolak admin</p>
            <p className="mt-0.5">Alasan: {product.rejection_reason}</p>
          </div>
        </div>
      )}
      <ProductForm mode="edit" product={product} />
    </>
  );
}
