import type { Metadata } from "next";
import Link from "next/link";
import { Star } from "lucide-react";
import Header from "@/components/layouts/Header";
import Footer from "@/components/layouts/Footer";
import MyReviewCard, { ProductThumb } from "@/components/reviews/MyReviewCard";
import {
  EmptyState,
  ErrorState,
  Pagination,
  pageParam,
  singleParam,
} from "@/components/store/StoreUI";
import { ApiError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { getServerToken, redirectIfUnauthorized } from "@/lib/server-auth";
import { orderService } from "@/services/order.service";
import type { ApiPendingReview } from "@/types/navbar-api";
import type { ApiMyReview } from "@/types/order";
import type { PaginationMeta } from "@/types/product";

export const metadata: Metadata = { title: "Ulasan Saya - SobatKamera" };

const PAGE_SIZE = 10;

type Tab = "pending" | "mine";
type SearchParams = Record<string, string | string[] | undefined>;

export default async function MyReviewsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const tab: Tab = singleParam(params.tab) === "mine" ? "mine" : "pending";
  const page = pageParam(params.page);

  const hrefFor = (next: { tab: Tab; page?: number }) => {
    const query = new URLSearchParams();
    if (next.tab === "mine") query.set("tab", "mine");
    if (next.page && next.page > 1) query.set("page", String(next.page));
    const qs = query.toString();
    return qs ? `/reviews?${qs}` : "/reviews";
  };

  let pending: ApiPendingReview[] = [];
  let reviews: ApiMyReview[] = [];
  let meta: PaginationMeta | null = null;
  let errorMessage: string | null = null;
  try {
    const token = await getServerToken();
    const [pendingResult, mineResult] = await Promise.all([
      orderService.pendingReviews(token),
      tab === "mine" ? orderService.myReviews({ page, limit: PAGE_SIZE }, token) : null,
    ]);
    pending = pendingResult;
    if (mineResult) {
      reviews = mineResult.reviews;
      meta = mineResult.meta;
    }
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirectIfUnauthorized(error, hrefFor({ tab, page }));
    }
    errorMessage = error instanceof ApiError ? error.message : "Gagal memuat ulasan.";
  }

  const tabs: { value: Tab; label: string; count?: number }[] = [
    { value: "pending", label: "Belum diulas", count: pending.length },
    { value: "mine", label: "Ulasan saya", count: meta?.total },
  ];

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50 pt-36 pb-20 md:pt-24">
        <div className="container mx-auto max-w-3xl px-4">
          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">Ulasan</h1>
          <p className="mt-1 mb-6 text-gray-600">
            Bagikan pengalamanmu supaya pembeli lain bisa memilih dengan yakin.
          </p>

          <div className="mb-5 inline-flex rounded-xl border border-gray-300 bg-white p-1">
            {tabs.map((option) => (
              <Link
                key={option.value}
                href={hrefFor({ tab: option.value })}
                aria-current={tab === option.value ? "page" : undefined}
                className={`flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-sm font-medium ${
                  tab === option.value ? "bg-black text-white" : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                {option.label}
                {!!option.count && (
                  <span className={tab === option.value ? "text-gray-300" : "text-gray-500"}>
                    {option.count}
                  </span>
                )}
              </Link>
            ))}
          </div>

          {errorMessage ? (
            <ErrorState message={errorMessage} />
          ) : tab === "pending" ? (
            pending.length === 0 ? (
              <EmptyState
                icon={Star}
                title="Semua pesanan sudah kamu ulas"
                description="Pesanan yang sudah selesai dan belum diulas akan muncul di sini."
              />
            ) : (
              <ul className="space-y-3">
                {pending.map((item) => (
                  <li
                    key={item.transaction_id}
                    className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-4"
                  >
                    <ProductThumb src={item.product.gambar} alt={item.product.nama_kamera} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-gray-900">
                        {item.product.nama_kamera}
                      </p>
                      <p className="truncate text-sm text-gray-500">
                        {item.product.owner.store?.nama_toko ?? item.product.owner.name} ·{" "}
                        {item.transaction_type === "sewa" ? "Sewa" : "Beli"}{" "}
                        {formatDate(item.transaction_date)}
                      </p>
                    </div>
                    <Link
                      href={`/orders/${item.transaction_type}/${item.transaction_id}#ulasan`}
                      className="inline-flex h-9 shrink-0 items-center rounded-lg bg-black px-3 text-sm font-medium text-white hover:bg-gray-800"
                    >
                      Tulis Ulasan
                    </Link>
                  </li>
                ))}
              </ul>
            )
          ) : reviews.length === 0 ? (
            <EmptyState
              icon={Star}
              title="Belum ada ulasan"
              description="Ulasan yang sudah kamu tulis akan muncul di sini."
            />
          ) : (
            <>
              <ul className="space-y-3">
                {reviews.map((review) => (
                  <MyReviewCard key={review.review_id} review={review} />
                ))}
              </ul>
              {meta && (
                <Pagination
                  meta={meta}
                  hrefForPage={(next) => hrefFor({ tab: "mine", page: next })}
                />
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
