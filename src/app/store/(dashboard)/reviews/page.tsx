import type { Metadata } from "next";
import Link from "next/link";
import { Star } from "lucide-react";
import {
  EmptyState,
  ErrorState,
  PageTitle,
  Pagination,
  pageParam,
} from "@/components/store/StoreUI";
import { ApiError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { getServerToken, redirectIfUnauthorized } from "@/lib/server-auth";
import { sellerService } from "@/services/seller.service";
import type { OwnerReviewList } from "@/types/seller";

export const metadata: Metadata = { title: "Ulasan - SobatKamera" };

const PAGE_SIZE = 10;

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex" aria-label={`Rating ${rating} dari 5`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          className={`h-4 w-4 ${index < rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
        />
      ))}
    </span>
  );
}

export default async function StoreReviewsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const page = pageParam((await searchParams).page);
  const hrefForPage = (next: number) => (next > 1 ? `/store/reviews?page=${next}` : "/store/reviews");

  let result: OwnerReviewList | null = null;
  let errorMessage: string | null = null;
  try {
    result = await sellerService.reviews({ page, limit: PAGE_SIZE }, await getServerToken());
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirectIfUnauthorized(error, hrefForPage(page));
    }
    errorMessage = error instanceof ApiError ? error.message : "Gagal memuat ulasan.";
  }

  return (
    <>
      <PageTitle
        title="Ulasan"
        description={
          result && result.meta.total > 0
            ? `${result.meta.total} ulasan dari penyewa dan pembeli produkmu.`
            : "Ulasan dari penyewa dan pembeli produkmu."
        }
      />

      {errorMessage ? (
        <ErrorState message={errorMessage} />
      ) : !result || result.reviews.length === 0 ? (
        <EmptyState
          icon={Star}
          title="Belum ada ulasan"
          description="Ulasan muncul setelah pesanan selesai dan pembeli menuliskannya."
        />
      ) : (
        <>
          <ul className="divide-y divide-gray-100 rounded-2xl border border-gray-200 bg-white">
            {result.reviews.map((review) => (
              <li key={review.review_id} className="p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link
                    href={`/product/${review.product.product_id}`}
                    className="font-semibold text-gray-900 hover:underline"
                  >
                    {review.product.nama_kamera}
                  </Link>
                  <span className="text-sm text-gray-500">{formatDate(review.created_at)}</span>
                </div>
                <div className="mt-1 flex items-center gap-2 text-sm text-gray-600">
                  <Stars rating={review.rating} />
                  <span>oleh {review.user.fullname || review.user.name}</span>
                </div>
                {review.comment && <p className="mt-2 text-gray-700">{review.comment}</p>}
              </li>
            ))}
          </ul>
          <Pagination meta={result.meta} hrefForPage={hrefForPage} />
        </>
      )}
    </>
  );
}
