"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LoaderCircle, XCircle } from "lucide-react";
import { ApiError } from "@/lib/api";
import { orderService } from "@/services/order.service";

// Tombol batal untuk pembeli - hanya ditampilkan selama pesanan belum dikonfirmasi toko
export default function CancelOrderButton({
  type,
  id,
}: {
  type: "sewa" | "beli";
  id: string;
}) {
  const router = useRouter();
  const [isCancelling, setIsCancelling] = useState(false);
  const [error, setError] = useState("");

  const handleCancel = async () => {
    if (!window.confirm("Batalkan pesanan ini? Tindakan ini tidak bisa diurungkan.")) return;
    setIsCancelling(true);
    setError("");
    try {
      await orderService.cancel(type, id);
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Pesanan gagal dibatalkan.");
      setIsCancelling(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleCancel}
        disabled={isCancelling}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 px-3 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 disabled:opacity-60"
      >
        {isCancelling ? (
          <LoaderCircle className="h-4 w-4 animate-spin" />
        ) : (
          <XCircle className="h-4 w-4" />
        )}
        Batalkan
      </button>
      {error && (
        <p role="alert" className="w-full text-xs text-red-600">
          {error}
        </p>
      )}
    </>
  );
}
