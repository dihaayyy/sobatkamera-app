import type { Metadata } from "next";
import Link from "next/link";
import { Camera, History, PackageCheck, Store } from "lucide-react";
import ProductReviewActions from "@/components/admin/ProductReviewActions";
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
import { getCategory } from "@/lib/categories";
import { formatDateTime, formatRupiah } from "@/lib/format";
import { getServerToken, redirectIfUnauthorized } from "@/lib/server-auth";
import { adminService, type ProductStatus } from "@/services/admin.service";
import { toNumber } from "@/services/product.service";
import {
  PRODUCT_STATUS,
  sellerName,
  storeLocationLabel,
  type ProductListResponse,
} from "@/types/product";

export const metadata: Metadata = { title: "Verifikasi Produk - Admin SobatKamera" };

const PAGE_SIZE = 10;

// "all" hanya dipakai di URL; ke backend dikirim tanpa filter status
type StatusTab = ProductStatus | "all";

const STATUS_TABS: { value: StatusTab; label: string }[] = [
  { value: "pending_verification", label: "Menunggu verifikasi" },
  { value: "published", label: "Tayang" },
  { value: "rejected", label: "Ditolak" },
  { value: "all", label: "Semua" },
];

type SearchParams = Record<string, string | string[] | undefined>;

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const statusParam = singleParam(params.status);
  // Default: antrean yang perlu diverifikasi
  const tab = STATUS_TABS.find((item) => item.value === statusParam)?.value ?? "pending_verification";
  const page = pageParam(params.page);

  const hrefFor = (next: { tab: StatusTab; page?: number }) => {
    const query = new URLSearchParams();
    if (next.tab !== "pending_verification") query.set("status", next.tab);
    if (next.page && next.page > 1) query.set("page", String(next.page));
    const qs = query.toString();
    return qs ? `/admin/products?${qs}` : "/admin/products";
  };

  const token = await getServerToken();
  let result: ProductListResponse | null = null;
  let pendingTotal: number | undefined;
  let errorMessage: string | null = null;
  try {
    const status = tab === "all" ? undefined : tab;
    const [list, pending] = await Promise.all([
      adminService.products({ status, page, limit: PAGE_SIZE }, token),
      tab === "pending_verification"
        ? null
        : adminService.products({ status: "pending_verification", limit: 1 }, token),
    ]);
    result = list;
    pendingTotal = (pending ?? list).meta.total;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirectIfUnauthorized(error, hrefFor({ tab, page }));
    }
    errorMessage = error instanceof ApiError ? error.message : "Gagal memuat produk.";
  }

  return (
    <>
      <PageTitle
        title="Verifikasi Produk"
        description="Periksa produk baru, dan produk yang nama, deskripsi, kategori, atau fotonya diubah penjual, sebelum tayang di katalog."
      />

      <FilterChips
        options={STATUS_TABS.map((item) => ({
          label: item.label,
          href: hrefFor({ tab: item.value }),
          active: item.value === tab,
          count: item.value === "pending_verification" ? pendingTotal : undefined,
        }))}
      />

      {errorMessage ? (
        <ErrorState message={errorMessage} />
      ) : !result || result.products.length === 0 ? (
        <EmptyState
          icon={PackageCheck}
          title={tab === "pending_verification" ? "Antrean kosong" : "Belum ada produk"}
          description={
            tab === "pending_verification"
              ? "Semua produk sudah diverifikasi. Produk baru dari penjual akan muncul di sini."
              : undefined
          }
        />
      ) : (
        <>
          <ul className="space-y-4">
            {result.products.map((product) => {
              const rentPrice = toNumber(product.harga_sewa_per_hari);
              const sellPrice = toNumber(product.harga_jual);
              const published = product.status === "published";
              const statusInfo = PRODUCT_STATUS[product.status];
              const store = product.owner.store;
              return (
                <li
                  key={product.product_id}
                  className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-4 sm:flex-row"
                >
                  <span className="flex h-40 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-100 text-gray-400 sm:h-32 sm:w-32">
                    {product.gambar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={product.gambar} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <Camera className="h-8 w-8" />
                    )}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-gray-900">{product.nama_kamera}</p>
                      <StatusBadge label={statusInfo.label} tone={statusInfo.tone} />
                    </div>
                    <p className="mt-0.5 text-sm text-gray-500">
                      {getCategory(product.kategori)?.label ?? "Tanpa kategori"}
                      {` · diajukan ${formatDateTime(product.created_at)}`}
                      {product.updated_at !== product.created_at &&
                        ` · diubah ${formatDateTime(product.updated_at)}`}
                    </p>

                    {product.rejection_reason && (
                      <p
                        className={`mt-2 flex gap-1.5 rounded-lg px-3 py-2 text-sm ${
                          product.status === "rejected"
                            ? "bg-red-50 text-red-800"
                            : "bg-amber-50 text-amber-900"
                        }`}
                      >
                        <History className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>
                          {product.status === "rejected"
                            ? "Ditolak: "
                            : "Diajukan ulang setelah ditolak. Alasan sebelumnya: "}
                          {product.rejection_reason}
                        </span>
                      </p>
                    )}

                    <p className="mt-2 flex items-center gap-1.5 text-sm text-gray-700">
                      <Store className="h-4 w-4 shrink-0 text-gray-400" />
                      <span className="truncate">
                        {sellerName(product.owner)}
                        {storeLocationLabel(store) && ` (${storeLocationLabel(store)})`}
                        {!store && " · belum punya toko"}
                      </span>
                    </p>

                    {product.deskripsi && (
                      <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm text-gray-600">
                        {product.deskripsi}
                      </p>
                    )}

                    <p className="mt-2 flex flex-wrap gap-x-4 text-sm text-gray-700">
                      <span>
                        Sewa:{" "}
                        {rentPrice !== undefined && product.stok_sewa > 0
                          ? `${formatRupiah(rentPrice)}/hari · stok ${product.stok_sewa}`
                          : "—"}
                      </span>
                      <span>
                        Jual:{" "}
                        {sellPrice !== undefined && product.stok_jual > 0
                          ? `${formatRupiah(sellPrice)} · stok ${product.stok_jual}`
                          : "—"}
                      </span>
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                    <ProductReviewActions
                      productId={product.product_id}
                      productName={product.nama_kamera}
                      status={product.status}
                    />
                    {published && (
                      <Link
                        href={`/product/${product.product_id}`}
                        className="flex h-9 items-center rounded-lg border border-gray-300 px-3 text-sm font-medium text-gray-700 hover:border-gray-900"
                      >
                        Lihat
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          <Pagination meta={result.meta} hrefForPage={(next) => hrefFor({ tab, page: next })} />
        </>
      )}
    </>
  );
}
