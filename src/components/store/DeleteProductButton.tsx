"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LoaderCircle, Trash2 } from "lucide-react";
import { ApiError } from "@/lib/api";
import { productService } from "@/services/product.service";

export default function DeleteProductButton({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm(`Hapus "${productName}"? Tindakan ini tidak bisa dibatalkan.`)) {
      return;
    }

    setIsDeleting(true);
    try {
      await productService.remove(productId);
      router.refresh();
    } catch (error) {
      // Produk yang sudah punya transaksi bisa ditolak backend
      window.alert(
        error instanceof ApiError
          ? `Produk gagal dihapus: ${error.message}`
          : "Produk gagal dihapus."
      );
      setIsDeleting(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isDeleting}
      aria-label={`Hapus ${productName}`}
      className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-300 text-gray-600 transition-colors hover:border-red-600 hover:text-red-600 disabled:opacity-50"
    >
      {isDeleting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
    </button>
  );
}
