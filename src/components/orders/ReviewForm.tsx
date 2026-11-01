"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { LoaderCircle, Star } from "lucide-react";
import { ApiError } from "@/lib/api";
import { orderService } from "@/services/order.service";

const RATING_LABELS = ["", "Sangat buruk", "Kurang", "Cukup", "Bagus", "Sangat bagus"];
const MIN_COMMENT = 5;

export default function ReviewForm({
  productId,
  existing,
  onDone,
  onCancel,
}: {
  productId: string;
  existing?: { reviewId: string; rating: number; comment: string | null };
  onDone?: () => void;
  onCancel?: () => void;
}) {
  const router = useRouter();
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState(existing?.comment ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const shown = hovered || rating;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = comment.trim();
    if (rating === 0) {
      setError("Pilih jumlah bintang dulu.");
      return;
    }
    if (trimmed && trimmed.length < MIN_COMMENT) {
      setError(`Komentar minimal ${MIN_COMMENT} karakter, atau kosongkan saja.`);
      return;
    }

    setIsSaving(true);
    setError("");
    try {
      if (existing) {
        await orderService.updateReview(existing.reviewId, { rating, comment: trimmed || null });
      } else {
        await orderService.createReview({
          product_id: productId,
          rating,
          comment: trimmed || undefined,
        });
      }
      router.refresh();
      onDone?.();
      setIsSaving(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Ulasan gagal dikirim.");
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <div className="flex items-center gap-1" onMouseLeave={() => setHovered(0)}>
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                setRating(value);
                setError("");
              }}
              onMouseEnter={() => setHovered(value)}
              aria-label={`${value} bintang`}
              aria-pressed={rating === value}
              className="p-0.5"
            >
              <Star
                className={`h-7 w-7 transition-colors ${
                  value <= shown ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                }`}
              />
            </button>
          ))}
          {shown > 0 && <span className="ml-2 text-sm text-gray-600">{RATING_LABELS[shown]}</span>}
        </div>
      </div>

      <textarea
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        rows={3}
        maxLength={1000}
        placeholder="Ceritakan pengalamanmu: kondisi barang, pelayanan toko, dll. (opsional)"
        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-gray-900"
      />

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-black px-4 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-60"
        >
          {isSaving && <LoaderCircle className="h-4 w-4 animate-spin" />}
          {existing ? "Simpan Perubahan" : "Kirim Ulasan"}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSaving}
            className="inline-flex h-10 items-center rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-900 hover:border-gray-900 disabled:opacity-60"
          >
            Batal
          </button>
        )}
      </div>
    </form>
  );
}
