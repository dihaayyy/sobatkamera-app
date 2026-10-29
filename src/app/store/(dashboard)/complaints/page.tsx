import type { Metadata } from "next";
import { MessageSquareWarning, UserRound } from "lucide-react";
import ComplaintResponder from "@/components/store/ComplaintResponder";
import {
  EmptyState,
  ErrorState,
  FilterChips,
  PageTitle,
  Pagination,
  StatusBadge,
  pageParam,
  singleParam,
} from "@/components/store/StoreUI";
import { ApiError } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { orderCode } from "@/lib/navbar-mappers";
import { getServerToken, redirectIfUnauthorized } from "@/lib/server-auth";
import { sellerService } from "@/services/seller.service";
import type { ComplaintStatus, OwnerComplaintList } from "@/types/seller";

export const metadata: Metadata = { title: "Komplain - SobatKamera" };

const PAGE_SIZE = 10;

const STATUS_FILTERS: { value?: ComplaintStatus; label: string }[] = [
  { value: undefined, label: "Semua" },
  { value: "menunggu", label: "Menunggu" },
  { value: "diproses", label: "Diproses" },
  { value: "selesai", label: "Selesai" },
];

const STATUS_BADGE: Record<ComplaintStatus, { label: string; tone: "amber" | "blue" | "green" }> = {
  menunggu: { label: "Menunggu tanggapan", tone: "amber" },
  diproses: { label: "Diproses", tone: "blue" },
  selesai: { label: "Selesai", tone: "green" },
};

type SearchParams = Record<string, string | string[] | undefined>;

export default async function StoreComplaintsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const statusParam = singleParam(params.status);
  const status = STATUS_FILTERS.find((filter) => filter.value === statusParam)?.value;
  const page = pageParam(params.page);

  const hrefFor = (next: { status?: ComplaintStatus; page?: number }) => {
    const query = new URLSearchParams();
    if (next.status) query.set("status", next.status);
    if (next.page && next.page > 1) query.set("page", String(next.page));
    const qs = query.toString();
    return qs ? `/store/complaints?${qs}` : "/store/complaints";
  };

  let result: OwnerComplaintList | null = null;
  let errorMessage: string | null = null;
  try {
    result = await sellerService.complaints({ status, page, limit: PAGE_SIZE }, await getServerToken());
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirectIfUnauthorized(error, hrefFor({ status, page }));
    }
    errorMessage = error instanceof ApiError ? error.message : "Gagal memuat komplain.";
  }

  return (
    <>
      <PageTitle
        title="Komplain"
        description="Tanggapi keluhan pembeli secepatnya supaya rating tokomu tetap baik."
      />

      <FilterChips
        options={STATUS_FILTERS.map((filter) => ({
          label: filter.label,
          href: hrefFor({ status: filter.value }),
          active: filter.value === status,
        }))}
      />

      {errorMessage ? (
        <ErrorState message={errorMessage} />
      ) : !result || result.complaints.length === 0 ? (
        <EmptyState
          icon={MessageSquareWarning}
          title="Tidak ada komplain"
          description={status ? "Tidak ada komplain dengan status ini." : "Semoga tetap begitu! 🎉"}
        />
      ) : (
        <>
          <ul className="space-y-4">
            {result.complaints.map((complaint) => {
              const badge = STATUS_BADGE[complaint.status];
              const transactionId =
                complaint.rentalTransaction?.rental_transaction_id ??
                complaint.saleTransaction?.sale_transaction_id;
              return (
                <li key={complaint.complaint_id} className="rounded-2xl border border-gray-200 bg-white p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-gray-500">
                        {transactionId ? `Pesanan ${orderCode(transactionId)} · ` : ""}
                        {complaint.rentalTransaction ? "Sewa" : "Pembelian"} ·{" "}
                        {formatDateTime(complaint.created_at)}
                      </p>
                      <p className="mt-1 font-semibold text-gray-900">{complaint.product.nama_kamera}</p>
                    </div>
                    <StatusBadge label={badge.label} tone={badge.tone} />
                  </div>

                  <p className="mt-3 flex items-center gap-2 text-sm text-gray-600">
                    <UserRound className="h-4 w-4 text-gray-400" />
                    {complaint.user.fullname || complaint.user.name}
                  </p>
                  <div className="mt-3 rounded-xl bg-gray-50 p-4 text-sm">
                    <p className="font-semibold text-gray-900">{complaint.issue}</p>
                    {complaint.description && (
                      <p className="mt-1 whitespace-pre-line text-gray-700">{complaint.description}</p>
                    )}
                  </div>

                  <ComplaintResponder
                    complaintId={complaint.complaint_id}
                    status={complaint.status}
                    response={complaint.response}
                  />
                </li>
              );
            })}
          </ul>
          <Pagination meta={result.meta} hrefForPage={(next) => hrefFor({ status, page: next })} />
        </>
      )}
    </>
  );
}
