import type { Metadata } from "next";
import { ArrowLeft, Bell } from "lucide-react";
import Header from "@/components/layouts/Header";
import Footer from "@/components/layouts/Footer";
import NotificationList from "@/components/notifications/NotificationList";
import {
  EmptyState,
  ErrorState,
  FilterChips,
  Pagination,
  pageParam,
  singleParam,
} from "@/components/store/StoreUI";
import { ApiError } from "@/lib/api";
import type { NotificationItem } from "@/lib/navbar-data";
import { mapNotification } from "@/lib/navbar-mappers";
import { getServerToken, redirectIfUnauthorized } from "@/lib/server-auth";
import { navbarService } from "@/services/navbar.service";
import type { PaginationMeta } from "@/types/product";
import Link from "next/link";

export const metadata: Metadata = { title: "Notifikasi - SobatKamera" };

const PAGE_SIZE = 20;

const CATEGORIES: { value?: "transaksi" | "tenggat"; label: string }[] = [
  { value: undefined, label: "Semua" },
  { value: "transaksi", label: "Transaksi" },
  { value: "tenggat", label: "Tenggat" },
];

type SearchParams = Record<string, string | string[] | undefined>;

export default async function NotificationsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const categoryParam = singleParam(params.category);
  const category = CATEGORIES.find(
    (option) => option.value === categoryParam,
  )?.value;
  const page = pageParam(params.page);

  const hrefFor = (next: { category?: string; page?: number }) => {
    const query = new URLSearchParams();
    if (next.category) query.set("category", next.category);
    if (next.page && next.page > 1) query.set("page", String(next.page));
    const qs = query.toString();
    return qs ? `/notifications?${qs}` : "/notifications";
  };

  let items: NotificationItem[] = [];
  let unreadCount = 0;
  let meta: PaginationMeta | null = null;
  let errorMessage: string | null = null;
  try {
    const result = await navbarService.notifications(
      { category, page, limit: PAGE_SIZE },
      await getServerToken(),
    );
    items = result.notifications.map(mapNotification);
    unreadCount = result.unread_count;
    meta = result.meta;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirectIfUnauthorized(error, hrefFor({ category, page }));
    }
    errorMessage =
      error instanceof ApiError ? error.message : "Gagal memuat notifikasi.";
  }

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50 pt-36 pb-20 md:pt-24">
        <div className="container mx-auto max-w-3xl px-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 mb-4 text-sm font-medium text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Beranda
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
            Notifikasi
          </h1>
          <p className="mt-1 mb-6 text-gray-600">
            Kabar pesanan, tenggat pembayaran, dan pengembalian barang.
          </p>

          <FilterChips
            options={CATEGORIES.map((option) => ({
              label: option.label,
              href: hrefFor({ category: option.value }),
              active: option.value === category,
            }))}
          />

          {errorMessage ? (
            <ErrorState message={errorMessage} />
          ) : items.length === 0 ? (
            <EmptyState
              icon={Bell}
              title={
                category
                  ? "Tidak ada notifikasi di kategori ini"
                  : "Belum ada notifikasi"
              }
              description="Notifikasi tentang pesananmu akan muncul di sini."
            />
          ) : (
            <>
              <NotificationList items={items} unreadCount={unreadCount} />
              {meta && (
                <Pagination
                  meta={meta}
                  hrefForPage={(next) => hrefFor({ category, page: next })}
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
