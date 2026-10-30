"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BadgeCheck, LoaderCircle, Undo2 } from "lucide-react";
import { ApiError } from "@/lib/api";
import { adminService, type ProductStatus } from "@/services/admin.service";

// Verifikasi produk (tayangkan di katalog) atau turunkan kembali ke antrean
export default function ProductVerifyButton({
  productId,
  productName,
  status,
}: {
  productId: string;
  productName: string;
  status: ProductStatus;
}) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const published = status === "published";

  const handleClick = async () => {
    if (
      published &&
      !window.confirm(`Turunkan "${productName}" dari katalog? Produk kembali menunggu verifikasi.`)
    ) {
      return;
    }

    setIsSaving(true);
    try {
      await adminService.setProductStatus(
        productId,
        published ? "pending_verification" : "published"
      );
      router.refresh();
    } catch (error) {
      window.alert(
        error instanceof ApiError
          ? `Status produk gagal diubah: ${error.message}`
          : "Status produk gagal diubah."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const Icon = isSaving ? LoaderCircle : published ? Undo2 : BadgeCheck;

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isSaving}
      className={`inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors disabled:opacity-50 ${
        published
          ? "border border-gray-300 text-gray-700 hover:border-red-600 hover:text-red-600"
          : "bg-black text-white hover:bg-gray-800"
      }`}
    >
      <Icon className={`h-4 w-4 ${isSaving ? "animate-spin" : ""}`} />
      {published ? "Turunkan" : "Verifikasi"}
    </button>
  );
}
