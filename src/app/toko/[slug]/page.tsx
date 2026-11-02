import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  MapPin,
  MapPinOff,
  Package,
  PackageSearch,
  Star,
  Truck,
} from "lucide-react";
import Header from "@/components/layouts/Header";
import Footer from "@/components/layouts/Footer";
import ProductCard from "@/components/products/ProductCard";
import ChatSellerButton from "@/components/products/ChatSellerButton";
import { ApiError } from "@/lib/api";
import {
  BUYER_LOCATION_COOKIE,
  formatDistance,
  parseBuyerLocation,
  type Coordinates,
} from "@/lib/buyer-location";
import { productService, toCardData } from "@/services/product.service";
import { storeService } from "@/services/store.service";
import { storeLocationLabel, type ProductListResponse } from "@/types/product";
import type { ApiPublicStore } from "@/types/store";

const PAGE_SIZE = 12;

type Tipe = "sewa" | "beli" | undefined;

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ tipe?: string; page?: string }>;
};

async function loadStore(slug: string, buyer: Coordinates | null) {
  try {
    return await storeService.getBySlug(slug, buyer);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}

const buyerFromCookie = async () =>
  parseBuyerLocation((await cookies()).get(BUYER_LOCATION_COOKIE)?.value);

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const store = await storeService.getBySlug(slug);
    return {
      title: `${store.nama_toko} - SobatKamera`,
      description: store.deskripsi ?? `Sewa & beli kamera dari ${store.nama_toko}.`,
    };
  } catch {
    return { title: "Toko - SobatKamera" };
  }
}

function tokoHref(slug: string, tipe: Tipe, page = 1) {
  const params = new URLSearchParams();
  if (tipe) params.set("tipe", tipe);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return `/toko/${encodeURIComponent(slug)}${query ? `?${query}` : ""}`;
}

function RentalRangeInfo({ store }: { store: ApiPublicStore }) {
  if (store.latitude === null) return null;

  if (store.dalam_jangkauan_sewa === false) {
    return (
      <p className="flex items-start gap-2 text-sm text-amber-800">
        <MapPinOff className="mt-0.5 h-4 w-4 shrink-0" />
        Lokasimu ± {formatDistance(store.jarak_km ?? 0)} dari toko, di luar jangkauan sewa
        (maks. {store.radius_sewa_km} km). Kamu tetap bisa membeli.
      </p>
    );
  }

  return (
    <p className="flex items-start gap-2 text-sm text-gray-600">
      <Truck className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
      Melayani sewa dalam radius {store.radius_sewa_km} km
      {store.dalam_jangkauan_sewa && ` · ± ${formatDistance(store.jarak_km ?? 0)} dari lokasimu`}
    </p>
  );
}

function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-xl bg-gray-50 px-4 py-3">
      <dt className="text-xs text-gray-500">{label}</dt>
      <dd className="mt-0.5 font-semibold text-gray-900">{value}</dd>
    </div>
  );
}

export default async function StorePage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const query = await searchParams;
  const tipe: Tipe = query.tipe === "sewa" || query.tipe === "beli" ? query.tipe : undefined;
  const pageNumber = Number(query.page);
  const page = Number.isInteger(pageNumber) && pageNumber > 0 ? pageNumber : 1;

  const buyer = await buyerFromCookie();
  const store = await loadStore(slug, buyer);

  let result: ProductListResponse | null = null;
  let errorMessage: string | null = null;
  try {
    result = await productService.list(
      {
        owner_id: store.owner.user_id,
        page,
        limit: PAGE_SIZE,
        min_price_sewa: tipe === "sewa" ? 1 : undefined,
        min_price_jual: tipe === "beli" ? 1 : undefined,
        lat: buyer?.lat,
        lng: buyer?.lng,
      },
      { token: null, cache: "no-store" }
    );
  } catch (error) {
    errorMessage = error instanceof ApiError ? error.message : "Gagal memuat produk toko";
  }

  const products = result?.products.map(toCardData) ?? [];
  const meta = result?.meta;
  const location = storeLocationLabel(store);
  const joined = new Date(store.activated_at).toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });

  return (
    <>
      <Header />
      <main className="bg-white pt-36 pb-20 md:pt-24">
        <div className="container mx-auto px-4">
          {/* Profil toko */}
          <section className="rounded-2xl border border-gray-200 p-5 md:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex min-w-0 items-center gap-4">
                <span
                  aria-hidden
                  className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-black text-2xl font-bold text-white"
                >
                  {store.nama_toko.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
                    {store.nama_toko}
                  </h1>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600">
                    {location && (
                      <span className="flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        {location}
                      </span>
                    )}
                    <span className="flex items-center gap-1.5">
                      <CalendarDays className="h-4 w-4 text-gray-400" />
                      Bergabung {joined}
                    </span>
                  </div>
                </div>
              </div>
              <ChatSellerButton ownerId={store.owner.user_id} />
            </div>

            <dl className="mt-5 grid grid-cols-3 gap-3 sm:max-w-xl">
              <Stat label="Produk" value={store.stats.products} />
              <Stat
                label="Rating"
                value={
                  store.stats.rating !== null ? (
                    <span className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      {store.stats.rating}
                      <span className="text-xs font-normal text-gray-500">
                        ({store.stats.reviews})
                      </span>
                    </span>
                  ) : (
                    <span className="text-sm font-normal text-gray-500">Belum ada</span>
                  )
                }
              />
              <Stat label="Pesanan selesai" value={store.stats.completed_orders} />
            </dl>

            <div className="mt-4 space-y-3">
              <RentalRangeInfo store={store} />
              {store.deskripsi && (
                <p className="max-w-3xl whitespace-pre-line text-sm leading-relaxed text-gray-700">
                  {store.deskripsi}
                </p>
              )}
            </div>
          </section>

          {/* Produk toko */}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-xl font-bold text-gray-900">
              <Package className="h-5 w-5" />
              Produk {meta && <span className="font-normal text-gray-500">({meta.total})</span>}
            </h2>
            <div className="inline-flex rounded-lg border border-gray-300 p-1">
              {[
                { value: undefined, label: "Semua" },
                { value: "sewa" as const, label: "Bisa Disewa" },
                { value: "beli" as const, label: "Bisa Dibeli" },
              ].map((option) => (
                <Link
                  key={option.label}
                  href={tokoHref(store.slug, option.value)}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                    tipe === option.value ? "bg-black text-white" : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {option.label}
                </Link>
              ))}
            </div>
          </div>

          {errorMessage ? (
            <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center">
              <p className="font-semibold text-red-800">Produk tidak bisa dimuat</p>
              <p className="mt-1 text-sm text-red-700">{errorMessage}</p>
            </div>
          ) : products.length === 0 ? (
            <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-gray-300 px-6 py-16 text-center">
              <PackageSearch className="h-10 w-10 text-gray-400" />
              <p className="mt-4 font-semibold text-gray-900">
                {tipe ? "Tidak ada produk dengan filter ini" : "Toko ini belum punya produk"}
              </p>
              {tipe && (
                <Link
                  href={tokoHref(store.slug, undefined)}
                  className="mt-3 text-sm font-medium text-gray-900 underline underline-offset-4"
                >
                  Lihat semua produk
                </Link>
              )}
            </div>
          ) : (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {meta && meta.totalPages > 1 && (
            <nav aria-label="Halaman produk toko" className="mt-12 flex items-center justify-center gap-2">
              {meta.page > 1 ? (
                <Link
                  href={tokoHref(store.slug, tipe, meta.page - 1)}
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
                  href={tokoHref(store.slug, tipe, meta.page + 1)}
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
