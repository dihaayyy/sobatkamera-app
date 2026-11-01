"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Camera, LoaderCircle, Pencil, Star, Trash2 } from "lucide-react";
import ReviewForm from "@/components/orders/ReviewForm";
import { ApiError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { orderService } from "@/services/order.service";
import type { ApiMyReview } from "@/types/order";

export function ProductThumb({ src, alt }: { src: string | null; alt: string }) {
  return (
    <span className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-100 text-gray-300">
      {src ? (
        <Image src={src} alt={alt} fill sizes="64px" className="object-cover" />
      ) : (
        <Camera className="h-7 w-7" />
      )}
    </span>
  );
}

export default function MyReviewCard({ review }: { review: ApiMyReview }) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");
  const { product } = review;

  const handleDelete = async () => {
    if (!window.confirm("Hapus ulasan ini? Kamu bisa menulis ulasan baru setelahnya.")) return;
    setIsDeleting(true);
    setError("");
    try {
      await orderService.deleteReview(review.review_id);
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Gagal menghapus ulasan.");
      setIsDeleting(false);
    }
  };

  return (
    <li className="rounded-2xl border border-gray-200 bg-white p-5">
      <div className="flex gap-4">
        <Link href={`/product/${product.product_id}`}>
          <ProductThumb src={product.gambar} alt={product.nama_kamera} />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <Link
                href={`/product/${product.product_id}`}
                className="line-clamp-1 font-semibold text-gray-900 hover:underline"
              >
                {product.nama_kamera}
              </Link>
              <p className="truncate text-sm text-gray-500">
                {product.owner.store?.nama_toko ?? product.owner.name} · {formatDate(review.created_at)}
              </p>
            </div>
            {!isEditing && (
              <div className="flex shrink-0 gap-1">
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  aria-label="Ubah ulasan"
                  title="Ubah ulasan"
                  className="rounded p-1.5 text-gray-400 hover:text-gray-900"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  aria-label="Hapus ulasan"
                  title="Hapus ulasan"
                  className="rounded p-1.5 text-gray-400 hover:text-red-600 disabled:opacity-60"
                >
                  {isDeleting ? (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                </button>
              </div>
            )}
          </div>

          {isEditing ? (
            <div className="mt-3">
              <ReviewForm
                productId={product.product_id}
                existing={{
                  reviewId: review.review_id,
                  rating: review.rating,
                  comment: review.comment,
                }}
                onDone={() => setIsEditing(false)}
                onCancel={() => setIsEditing(false)}
              />
            </div>
          ) : (
            <>
              <div className="mt-2 flex" aria-label={`Rating ${review.rating} dari 5`}>
                {[1, 2, 3, 4, 5].map((value) => (
                  <Star
                    key={value}
                    className={`h-4 w-4 ${
                      value <= review.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                    }`}
                  />
                ))}
              </div>
              {review.comment && (
                <p className="mt-2 whitespace-pre-line text-sm text-gray-700">{review.comment}</p>
              )}
            </>
          )}
          {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
        </div>
      </div>
    </li>
  );
}
