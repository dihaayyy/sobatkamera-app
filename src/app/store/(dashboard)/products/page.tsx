import type { Metadata } from "next";
import Link from "next/link";
import { Camera, Package, Pencil, Plus } from "lucide-react";
import DeleteProductButton from "@/components/store/DeleteProductButton";
import {
  EmptyState,
  ErrorState,
  FilterChips,
  PageTitle,
  Pagination,
  PrimaryLink,
  StatusBadge,
  pageParam,
  singleParam,
} from "@/components/store/StoreUI";
import { FormAlert } from "@/components/ui/form-field";
import { ApiError } from "@/lib/api";
import { getCategory } from "@/lib/categories";
import { formatRupiah } from "@/lib/format";
import { getServerToken, redirectIfUnauthorized } from "@/lib/server-auth";
import {
  productService,
  toNumber,
  type MyProductStatus,
} from "@/services/product.service";
import { PRODUCT_STATUS, type MyProductListResponse } from "@/types/product";

export const metadata: Metadata = { title: "Produk Saya - SobatKamera" };

const PAGE_SIZE = 10;

const STATUS_TABS: { value?: MyProductStatus; label: string }[] = [
  { value: undefined, label: "Semua" },
  { value: "pending_verification", label: "Menunggu verifikasi" },
  { value: "published", label: "Tayang" },
  { value: "rejected", label: "Ditolak" },
];

type SearchParams = Record<string, string | string[] | undefined>;

export default async function StoreProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const statusParam = singleParam(params.status);
  const status = STATUS_TABS.find((tab) => tab.value === statusParam)?.value;
  const page = pageParam(params.page);
  const flash = singleParam(params.created)
    ? "Produk berhasil ditambahkan dan sedang menunggu verifikasi admin."
    : singleParam(params.updated)
      ? singleParam(params.reverify)
        ? "Perubahan disimpan. Karena nama, deskripsi, kategori, atau foto berubah, produk diverifikasi ulang oleh admin sebelum tayang lagi."
        : "Perubahan produk berhasil disimpan."
      : null;

  const hrefFor = (next: { status?: MyProductStatus; page?: number }) => {
    const query = new URLSearchParams();
    if (next.status) query.set("status", next.status);
    if (next.page && next.page > 1) query.set("page", String(next.page));
    const qs = query.toString();
    return qs ? `/store/products?${qs}` : "/store/products";
  };

  let result: MyProductListResponse | null = null;
  let errorMessage: string | null = null;
  try {
    result = await productService.mine({ status, page, limit: PAGE_SIZE }, await getServerToken());
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirectIfUnauthorized(error, hrefFor({ status, page }));
    }
    errorMessage = error instanceof ApiError ? error.message : "Gagal memuat produk.";
  }

  return (
    <>
      <PageTitle
        title="Produk Saya"
        description="Kelola kamera dan peralatan yang kamu sewakan atau jual."
        action={
          <PrimaryLink href="/store/products/new">
            <Plus className="h-4 w-4" />
            Tambah Produk
          </PrimaryLink>
        }
      />

      {flash && <FormAlert variant="success">{flash}</FormAlert>}

      <FilterChips
        options={STATUS_TABS.map((tab) => ({
          label: tab.label,
          href: hrefFor({ status: tab.value }),
          active: tab.value === status,
        }))}
      />

      {errorMessage ? (
        <ErrorState message={errorMessage} />
      ) : !result || result.products.length === 0 ? (
        <EmptyState
          icon={Package}
          title={status ? "Tidak ada produk di kategori ini" : "Belum ada produk"}
          description={
            status
              ? undefined
              : "Tambahkan produk pertamamu. Setelah diverifikasi admin, produk akan tampil di katalog."
          }
          action={
            !status && (
              <PrimaryLink href="/store/products/new">
                <Plus className="h-4 w-4" />
                Tambah Produk
              </PrimaryLink>
            )
          }
        />
      ) : (
        <>
          <ul className="divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-200 bg-white">
            {result.products.map((product) => {
              const rentPrice = toNumber(product.harga_sewa_per_hari);
              const sellPrice = toNumber(product.harga_jual);
              const published = product.status === "published";
              const statusInfo = PRODUCT_STATUS[product.status];
              return (
                <li key={product.product_id} className="flex items-center gap-4 p-4">
                  <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-100 text-gray-400">
                    {product.gambar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={product.gambar} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <Camera className="h-6 w-6" />
                    )}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-semibold text-gray-900">{product.nama_kamera}</p>
                      <StatusBadge label={statusInfo.label} tone={statusInfo.tone} />
                    </div>
                    {product.status === "rejected" && product.rejection_reason && (
                      <p className="mt-1 text-sm text-red-700">
                        Alasan: {product.rejection_reason}{" "}
                        <Link
                          href={`/store/products/${product.product_id}/edit`}
                          className="font-medium underline underline-offset-2"
                        >
                          Perbaiki
                        </Link>
                      </p>
                    )}
                    <p className="mt-0.5 text-sm text-gray-500">
                      {getCategory(product.kategori)?.label ?? "Tanpa kategori"}
                    </p>
                    <p className="mt-1 flex flex-wrap gap-x-4 text-sm text-gray-700">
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

                  <div className="flex shrink-0 items-center gap-2">
                    {published && (
                      <Link
                        href={`/product/${product.product_id}`}
                        className="hidden h-9 items-center rounded-lg border border-gray-300 px-3 text-sm font-medium text-gray-700 hover:border-gray-900 sm:flex"
                      >
                        Lihat
                      </Link>
                    )}
                    <Link
                      href={`/store/products/${product.product_id}/edit`}
                      aria-label={`Edit ${product.nama_kamera}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-300 text-gray-600 hover:border-gray-900 hover:text-gray-900"
                    >
                      <Pencil className="h-4 w-4" />
                    </Link>
                    <DeleteProductButton
                      productId={product.product_id}
                      productName={product.nama_kamera}
                    />
                  </div>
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
