import type { Metadata } from "next";
import Link from "next/link";
import { MessageSquareWarning } from "lucide-react";
import Header from "@/components/layouts/Header";
import Footer from "@/components/layouts/Footer";
import { ProductThumb } from "@/components/reviews/MyReviewCard";
import {
  EmptyState,
  ErrorState,
  FilterChips,
  Pagination,
  StatusBadge,
  pageParam,
  singleParam,
} from "@/components/store/StoreUI";
import { ApiError } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { orderCode } from "@/lib/navbar-mappers";
import { getServerToken, redirectIfUnauthorized } from "@/lib/server-auth";
import { orderService } from "@/services/order.service";
import type { ApiMyComplaint } from "@/types/order";
import type { PaginationMeta } from "@/types/product";

export const metadata: Metadata = { title: "Komplain Saya - SobatKamera" };

const PAGE_SIZE = 10;

type Status = ApiMyComplaint["status"];

const STATUS_FILTERS: { value?: Status; label: string }[] = [
  { value: undefined, label: "Semua" },
  { value: "menunggu", label: "Menunggu respon" },
  { value: "diproses", label: "Sedang ditangani" },
  { value: "selesai", label: "Selesai" },
];

const STATUS_BADGE: Record<Status, { label: string; tone: "amber" | "blue" | "green" }> = {
  menunggu: { label: "Menunggu respon toko", tone: "amber" },
  diproses: { label: "Sedang ditangani", tone: "blue" },
  selesai: { label: "Selesai", tone: "green" },
};

// Detail pesanan menampilkan komplain lengkap & menandai tanggapan baru sebagai dibaca
const complaintHref = (complaint: ApiMyComplaint) => {
  const rentalId = complaint.rentalTransaction?.rental_transaction_id;
  const saleId = complaint.saleTransaction?.sale_transaction_id;
  if (rentalId) return `/orders/sewa/${rentalId}#komplain`;
  if (saleId) return `/orders/beli/${saleId}#komplain`;
  return "/orders";
};

type SearchParams = Record<string, string | string[] | undefined>;

export default async function MyComplaintsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const statusParam = singleParam(params.status);
  const status = STATUS_FILTERS.find((filter) => filter.value === statusParam)?.value;
  const page = pageParam(params.page);

  const hrefFor = (next: { status?: Status; page?: number }) => {
    const query = new URLSearchParams();
    if (next.status) query.set("status", next.status);
    if (next.page && next.page > 1) query.set("page", String(next.page));
    const qs = query.toString();
    return qs ? `/complaints?${qs}` : "/complaints";
  };

  let complaints: ApiMyComplaint[] = [];
  let meta: PaginationMeta | null = null;
  let errorMessage: string | null = null;
  try {
    const result = await orderService.myComplaints(
      { status, page, limit: PAGE_SIZE },
      await getServerToken()
    );
    complaints = result.complaints;
    meta = result.meta;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirectIfUnauthorized(error, hrefFor({ status, page }));
    }
    errorMessage = error instanceof ApiError ? error.message : "Gagal memuat komplain.";
  }

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50 pt-36 pb-20 md:pt-24">
        <div className="container mx-auto max-w-3xl px-4">
          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">Komplain Saya</h1>
          <p className="mt-1 mb-6 text-gray-600">
            Pantau tanggapan toko atas masalah pesananmu. Komplain baru diajukan dari halaman
            detail pesanan.
          </p>

          <FilterChips
            options={STATUS_FILTERS.map((filter) => ({
              label: filter.label,
              href: hrefFor({ status: filter.value }),
              active: filter.value === status,
            }))}
          />

          {errorMessage ? (
            <ErrorState message={errorMessage} />
          ) : complaints.length === 0 ? (
            <EmptyState
              icon={MessageSquareWarning}
              title={status ? "Tidak ada komplain dengan status ini" : "Belum ada komplain"}
              description="Semoga pesananmu lancar terus! Kalau ada masalah, ajukan komplain dari detail pesanan."
              action={
                <Link
                  href="/orders"
                  className="inline-flex h-10 items-center rounded-xl bg-black px-4 text-sm font-medium text-white hover:bg-gray-800"
                >
                  Lihat Pesanan Saya
                </Link>
              }
            />
          ) : (
            <>
              <ul className="space-y-3">
                {complaints.map((complaint) => {
                  const badge = STATUS_BADGE[complaint.status];
                  const transactionId =
                    complaint.rentalTransaction?.rental_transaction_id ??
                    complaint.saleTransaction?.sale_transaction_id;
                  return (
                    <li key={complaint.complaint_id}>
                      <Link
                        href={complaintHref(complaint)}
                        className={`flex gap-4 rounded-2xl border bg-white p-4 transition-colors hover:border-gray-900 ${
                          complaint.has_unread_update ? "border-gray-900" : "border-gray-200"
                        }`}
                      >
                        <ProductThumb
                          src={complaint.product.gambar}
                          alt={complaint.product.nama_kamera}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <p className="text-xs font-medium text-gray-500">
                              {transactionId && `Pesanan ${orderCode(transactionId)} · `}
                              {complaint.product.owner.store?.nama_toko ??
                                complaint.product.owner.name}
                            </p>
                            <div className="flex items-center gap-2">
                              {complaint.has_unread_update && (
                                <span className="rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">
                                  Tanggapan baru
                                </span>
                              )}
                              <StatusBadge label={badge.label} tone={badge.tone} />
                            </div>
                          </div>
                          <p className="mt-1 truncate font-semibold text-gray-900">
                            {complaint.issue}
                          </p>
                          <p className="truncate text-sm text-gray-600">
                            {complaint.product.nama_kamera}
                          </p>
                          {complaint.response && (
                            <p className="mt-2 line-clamp-2 rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-700">
                              <span className="font-medium">Tanggapan toko:</span>{" "}
                              {complaint.response}
                            </p>
                          )}
                          <p className="mt-2 text-xs text-gray-400">
                            Diperbarui {formatDateTime(complaint.updated_at)}
                          </p>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              {meta && (
                <Pagination
                  meta={meta}
                  hrefForPage={(next) => hrefFor({ status, page: next })}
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
