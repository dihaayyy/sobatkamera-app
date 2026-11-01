"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { BadgeCheck, CircleX, LoaderCircle, Undo2 } from "lucide-react";
import { ApiError } from "@/lib/api";
import { adminService, type ProductDecision, type ProductStatus } from "@/services/admin.service";

const MIN_REASON = 10;
const MAX_REASON = 500;

const QUICK_REASONS = [
  "Foto tidak jelas atau bukan foto barang asli.",
  "Deskripsi kurang lengkap (kondisi & kelengkapan barang).",
  "Harga tidak wajar untuk barang ini.",
  "Kategori tidak sesuai dengan barangnya.",
  "Barang tidak boleh dijual/disewakan di SobatKamera.",
];

// Verifikasi produk (tayangkan) atau tolak/turunkan dengan alasan untuk penjual
export default function ProductReviewActions({
  productId,
  productName,
  status,
}: {
  productId: string;
  productName: string;
  status: ProductStatus;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState<ProductDecision["status"] | null>(null);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const published = status === "published";

  const decide = async (decision: ProductDecision) => {
    setSaving(decision.status);
    setError(null);
    try {
      await adminService.setProductStatus(productId, decision);
      setRejecting(false);
      setReason("");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Status produk gagal diubah.");
    } finally {
      setSaving(null);
    }
  };

  const handleReject = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = reason.trim();
    if (trimmed.length < MIN_REASON) {
      setError(`Alasan minimal ${MIN_REASON} karakter supaya penjual tahu apa yang harus diperbaiki.`);
      return;
    }
    void decide({ status: "rejected", rejection_reason: trimmed });
  };

  return (
    <div className="flex w-full flex-col items-stretch gap-2 sm:w-72 sm:items-end">
      <div className="flex flex-wrap gap-2 sm:justify-end">
        {!published && (
          <button
            type="button"
            onClick={() => decide({ status: "published" })}
            disabled={saving !== null}
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-black px-3 text-sm font-medium text-white transition-colors hover:bg-gray-800 disabled:opacity-50"
          >
            {saving === "published" ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <BadgeCheck className="h-4 w-4" />
            )}
            Verifikasi
          </button>
        )}
        {status !== "rejected" && !rejecting && (
          <button
            type="button"
            onClick={() => {
              setRejecting(true);
              setError(null);
            }}
            disabled={saving !== null}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-gray-300 px-3 text-sm font-medium text-gray-700 transition-colors hover:border-red-600 hover:text-red-600 disabled:opacity-50"
          >
            {published ? <Undo2 className="h-4 w-4" /> : <CircleX className="h-4 w-4" />}
            {published ? "Turunkan" : "Tolak"}
          </button>
        )}
      </div>

      {rejecting && (
        <form
          onSubmit={handleReject}
          className="w-full space-y-2 rounded-xl border border-red-200 bg-red-50/50 p-3 text-left"
        >
          <label htmlFor={`reason-${productId}`} className="block text-sm font-medium text-gray-900">
            {published ? "Alasan menurunkan" : "Alasan menolak"} &quot;{productName}&quot;
          </label>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_REASONS.map((text) => (
              <button
                key={text}
                type="button"
                onClick={() => setReason((current) => (current.trim() ? `${current.trim()} ${text}` : text))}
                className="rounded-full border border-gray-300 bg-white px-2 py-0.5 text-xs text-gray-700 hover:border-gray-900"
              >
                {text.replace(/\.$/, "")}
              </button>
            ))}
          </div>
          <textarea
            id={`reason-${productId}`}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            rows={3}
            maxLength={MAX_REASON}
            placeholder="Jelaskan apa yang perlu diperbaiki penjual."
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-gray-900"
          />
          <p className="text-xs text-gray-500">
            Alasan ini dikirim ke penjual lewat notifikasi dan email.
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setRejecting(false);
                setError(null);
              }}
              className="h-9 rounded-lg px-3 text-sm font-medium text-gray-600 hover:text-gray-900"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving !== null}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-red-600 px-3 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
            >
              {saving === "rejected" && <LoaderCircle className="h-4 w-4 animate-spin" />}
              {published ? "Turunkan produk" : "Tolak produk"}
            </button>
          </div>
        </form>
      )}

      {error && <p className="text-sm text-red-600 sm:text-right">{error}</p>}
    </div>
  );
}
