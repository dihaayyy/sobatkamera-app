import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { ChevronLeft, ChevronRight, MapPinOff, SearchX } from "lucide-react";
import Header from "@/components/layouts/Header";
import Footer from "@/components/layouts/Footer";
import ProductCard from "@/components/products/ProductCard";
import LocationFilter from "@/components/catalog/LocationFilter";
import NearMeToggle from "@/components/catalog/NearMeToggle";
import { categories, getCategory } from "@/lib/categories";
import { ApiError } from "@/lib/api";
import { BUYER_LOCATION_COOKIE, parseBuyerLocation } from "@/lib/buyer-location";
import { geoService, type Wilayah } from "@/services/geo.service";
import {
  productService,
  toCardData,
  type ProductQuery,
} from "@/services/product.service";
import type { ProductListResponse } from "@/types/product";

export const metadata: Metadata = {
  title: "Katalog - SobatKamera",
};

const PAGE_SIZE = 12;

type Filters = {
  q?: string;
  category?: string;
  tipe?: "sewa" | "beli";
  provinsi?: string;
  kota?: string;
  page: number;
};

type SearchParams = Record<string, string | string[] | undefined>;

const single = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value)?.trim() || undefined;

function parseFilters(params: SearchParams): Filters {
  const category = single(params.category);
  const tipe = single(params.tipe);
  const page = Number(single(params.page));
  return {
    q: single(params.q),
    // Kategori yang tidak dikenal diabaikan, supaya backend tidak menolak request
    category: getCategory(category) ? category : undefined,
    tipe: tipe === "sewa" || tipe === "beli" ? tipe : undefined,
    provinsi: single(params.provinsi),
    kota: single(params.kota),
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

// Buat URL katalog baru. Mengubah filter selalu kembali ke halaman 1.
function catalogHref(current: Filters, changes: Partial<Filters>) {
  const next = { ...current, page: 1, ...changes };
  const params = new URLSearchParams();
  if (next.q) params.set("q", next.q);
  if (next.category) params.set("category", next.category);
  if (next.tipe) params.set("tipe", next.tipe);
  if (next.provinsi) params.set("provinsi", next.provinsi);
  if (next.kota) params.set("kota", next.kota);
  if (next.page > 1) params.set("page", String(next.page));
  const query = params.toString();
  return query ? `/catalog?${query}` : "/catalog";
}

function chipClass(active: boolean) {
  return `shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
    active
      ? "border-black bg-black text-white"
      : "border-gray-300 bg-white text-gray-900 hover:border-gray-900"
  }`;
}

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const filters = parseFilters(await searchParams);
  const buyer = parseBuyerLocation((await cookies()).get(BUYER_LOCATION_COOKIE)?.value);
  // Lokasi pembeli diketahui + "Bisa Disewa": hanya toko yang jangkauannya sampai ke pembeli
  const onlyReachable = buyer !== null && filters.tipe === "sewa";

  const query: ProductQuery = {
    page: filters.page,
    limit: PAGE_SIZE,
    search: filters.q,
    kategori: filters.category,
    provinsi: filters.provinsi,
    kota: filters.kota,
    // Produk yang bisa disewa/dibeli = punya harga sewa/jual
    min_price_sewa: filters.tipe === "sewa" ? 1 : undefined,
    min_price_jual: filters.tipe === "beli" ? 1 : undefined,
    lat: buyer?.lat,
    lng: buyer?.lng,
    dalam_jangkauan: onlyReachable ? "true" : undefined,
  };

  let result: ProductListResponse | null = null;
  let errorMessage: string | null = null;
  let wilayah: Wilayah = [];
  const [productsResult, wilayahResult] = await Promise.allSettled([
    productService.list(query, { token: null, cache: "no-store" }),
    geoService.wilayah(),
  ]);
  if (productsResult.status === "fulfilled") {
    result = productsResult.value;
  } else {
    errorMessage =
      productsResult.reason instanceof ApiError
        ? productsResult.reason.message
        : "Gagal memuat produk";
  }
  // Tanpa daftar wilayah, katalog tetap tampil. Hanya filter lokasinya yang kosong
  if (wilayahResult.status === "fulfilled") wilayah = wilayahResult.value;

  const categoryLabel = getCategory(filters.category)?.label;
  const title = filters.q
    ? `Hasil pencarian "${filters.q}"`
    : categoryLabel ?? "Semua Produk";
  const products = result?.products.map(toCardData) ?? [];
  const meta = result?.meta;

  return (
    <>
      <Header />
      <main className="bg-white pt-36 pb-20 md:pt-24">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                {title}
              </h1>
              {meta && (
                <p className="mt-1 text-gray-600">
                  {meta.total} produk ditemukan
                  {filters.q && categoryLabel && ` di kategori ${categoryLabel}`}
                  {buyer && " · diurutkan dari toko terdekat"}
                </p>
              )}
            </div>
            {(filters.q || filters.category || filters.tipe || filters.provinsi) && (
              <Link
                href="/catalog"
                className="text-sm font-medium text-gray-900 underline underline-offset-4"
              >
                Hapus semua filter
              </Link>
            )}
          </div>

          {/* Filter kategori */}
          <div className="mt-6 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <Link
              href={catalogHref(filters, { category: undefined })}
              className={chipClass(!filters.category)}
            >
              Semua
            </Link>
            {categories.map(({ slug, label }) => (
              <Link
                key={slug}
                href={catalogHref(filters, { category: slug })}
                className={chipClass(filters.category === slug)}
              >
                {label}
              </Link>
            ))}
          </div>

          {/* Filter tipe & lokasi */}
          <div className="mt-4 flex flex-col gap-3 border-b border-gray-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="inline-flex self-start rounded-lg border border-gray-300 p-1">
              {[
                { value: undefined, label: "Semua" },
                { value: "sewa" as const, label: "Bisa Disewa" },
                { value: "beli" as const, label: "Bisa Dibeli" },
              ].map((option) => (
                <Link
                  key={option.label}
                  href={catalogHref(filters, { tipe: option.value })}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                    filters.tipe === option.value
                      ? "bg-black text-white"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {option.label}
                </Link>
              ))}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
              <NearMeToggle active={buyer !== null} />
              <Suspense>
                <LocationFilter
                  wilayah={wilayah}
                  provinsi={filters.provinsi}
                  kota={filters.kota}
                />
              </Suspense>
            </div>
          </div>

          {/* Hasil */}
          {errorMessage ? (
            <div className="mt-10 rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center">
              <p className="font-semibold text-red-800">
                Produk tidak bisa dimuat
              </p>
              <p className="mt-1 text-sm text-red-700">{errorMessage}</p>
            </div>
          ) : products.length === 0 && onlyReachable ? (
            <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed border-gray-300 px-6 py-16 text-center">
              <MapPinOff className="h-10 w-10 text-gray-400" />
              <p className="mt-4 font-semibold text-gray-900">
                Belum ada toko sewa di sekitarmu
              </p>
              <p className="mt-1 max-w-md text-sm text-gray-600">
                Tidak ada toko yang jangkauan sewanya sampai ke lokasimu. Kamu tetap
                bisa membeli kamera dari toko di seluruh Indonesia.
              </p>
              <Link
                href={catalogHref(filters, { tipe: "beli" })}
                className="mt-5 rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
              >
                Lihat produk yang bisa dibeli
              </Link>
            </div>
          ) : products.length === 0 ? (
            <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed border-gray-300 px-6 py-16 text-center">
              <SearchX className="h-10 w-10 text-gray-400" />
              <p className="mt-4 font-semibold text-gray-900">
                Produk tidak ditemukan
              </p>
              <p className="mt-1 text-sm text-gray-600">
                Coba kata kunci lain atau hapus beberapa filter.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {meta && meta.totalPages > 1 && (
            <nav
              aria-label="Halaman katalog"
              className="mt-12 flex items-center justify-center gap-2"
            >
              {meta.page > 1 ? (
                <Link
                  href={catalogHref(filters, { page: meta.page - 1 })}
                  aria-label="Halaman sebelumnya"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-300 hover:border-gray-900"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Link>
              ) : (
                <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-300">
                  <ChevronLeft className="h-4 w-4" />
                </span>
              )}

              <span className="px-3 text-sm text-gray-700">
                Halaman <strong>{meta.page}</strong> dari {meta.totalPages}
              </span>

              {meta.page < meta.totalPages ? (
                <Link
                  href={catalogHref(filters, { page: meta.page + 1 })}
                  aria-label="Halaman berikutnya"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-300 hover:border-gray-900"
                >
                  <ChevronRight className="h-4 w-4" />
                </Link>
              ) : (
                <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-300">
                  <ChevronRight className="h-4 w-4" />
                </span>
              )}
            </nav>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
