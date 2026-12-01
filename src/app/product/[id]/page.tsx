import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { Camera, ChevronRight, MapPin, Package, Star, Store } from "lucide-react";
import Header from "@/components/layouts/Header";
import Footer from "@/components/layouts/Footer";
import ProductActions, { type RentalRange } from "@/components/products/ProductActions";
import ChatSellerButton from "@/components/products/ChatSellerButton";
import { ApiError } from "@/lib/api";
import { BUYER_LOCATION_COOKIE, parseBuyerLocation } from "@/lib/buyer-location";
import { categoryHref, getCategory } from "@/lib/categories";
import { formatDate, formatRupiah } from "@/lib/format";
import {
  averageRating,
  productService,
  toNumber,
} from "@/services/product.service";
import { sellerName, storeLocationLabel, type ApiProduct } from "@/types/product";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ mode?: string }>;
};

async function loadProduct(id: string): Promise<ApiProduct> {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value ?? null;
  const buyer = parseBuyerLocation(cookieStore.get(BUYER_LOCATION_COOKIE)?.value);
  try {
    return await productService.getById(id, { token, buyer, cache: "no-store" });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  try {
    const product = await loadProduct(id);
    return { title: `${product.nama_kamera} - SobatKamera` };
  } catch {
    return { title: "Produk - SobatKamera" };
  }
}

export default async function ProductPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { mode } = await searchParams;
  const product = await loadProduct(id);
  const buyer = parseBuyerLocation((await cookies()).get(BUYER_LOCATION_COOKIE)?.value);

  const category = getCategory(product.kategori);
  const rating = averageRating(product);
  const rentPrice =
    product.stok_sewa > 0 ? toNumber(product.harga_sewa_per_hari) : undefined;
  const sellPrice =
    product.stok_jual > 0 ? toNumber(product.harga_jual) : undefined;

  const store = product.owner.store;
  const locationLabel = storeLocationLabel(store);
  const rentalRange: RentalRange | undefined =
    store && store.latitude !== null
      ? {
          radiusKm: store.radius_sewa_km,
          distanceKm: product.jarak_km ?? undefined,
          inRange: product.dalam_jangkauan_sewa,
        }
      : undefined;

  return (
    <>
      <Header />
      <main className="bg-white pt-36 pb-20 md:pt-24">
        <div className="container mx-auto px-4">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1 text-sm text-gray-500">
            <Link href="/catalog" className="hover:text-gray-900">
              Katalog
            </Link>
            {category && (
              <>
                <ChevronRight className="h-4 w-4" />
                <Link href={categoryHref(category.slug)} className="hover:text-gray-900">
                  {category.label}
                </Link>
              </>
            )}
            <ChevronRight className="h-4 w-4" />
            <span className="truncate text-gray-900">{product.nama_kamera}</span>
          </nav>

          {/* Produk belum tayang hanya bisa dibuka pemiliknya & admin */}
          {product.status === "pending_verification" && (
            <p className="mt-4 rounded-lg border border-yellow-300 bg-yellow-50 px-4 py-3 text-sm text-yellow-800">
              Produk ini masih menunggu verifikasi admin dan belum terlihat oleh
              publik.
            </p>
          )}
          {product.status === "rejected" && (
            <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              Produk ini ditolak admin dan tidak terlihat oleh publik
              {product.rejection_reason ? `. Alasan: ${product.rejection_reason}` : "."}{" "}
              <Link
                href={`/store/products/${product.product_id}/edit`}
                className="font-medium underline underline-offset-2"
              >
                Perbaiki produk
              </Link>
            </p>
          )}

          <div className="mt-6 grid gap-10 lg:grid-cols-[1.2fr_1fr]">
            {/* Gambar */}
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-gray-200 bg-gray-50">
              {product.gambar ? (
                <Image
                  src={product.gambar}
                  alt={product.nama_kamera}
                  fill
                  priority
                  sizes="(min-width: 1024px) 55vw, 100vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-gray-300">
                  <Camera className="h-24 w-24" />
                </div>
              )}
            </div>

            {/* Info & aksi */}
            <div>
              {category && (
                <span className="inline-block rounded-full bg-black px-3 py-1 text-xs text-white">
                  {category.label}
                </span>
              )}
              <h1 className="mt-3 text-2xl md:text-3xl font-bold text-gray-900">
                {product.nama_kamera}
              </h1>

              <div className="mt-2 flex items-center gap-1 text-sm text-gray-600">
                {product.reviews.length > 0 ? (
                  <>
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-medium text-gray-900">{rating}</span>
                    <span>({product.reviews.length} ulasan)</span>
                  </>
                ) : (
                  <span>Belum ada ulasan</span>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-gray-700">
                  {store ? (
                    <Link
                      href={`/toko/${encodeURIComponent(store.slug)}`}
                      className="flex items-center gap-1.5 font-medium hover:underline"
                    >
                      <Store className="h-4 w-4" />
                      {sellerName(product.owner)}
                    </Link>
                  ) : (
                    <span className="flex items-center gap-1.5">
                      <Store className="h-4 w-4" />
                      {sellerName(product.owner)}
                    </span>
                  )}
                  {locationLabel && (
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-4 w-4" />
                      {locationLabel}
                    </span>
                  )}
                </div>
                <ChatSellerButton productId={product.product_id} ownerId={product.owner_id} />
              </div>

              <div className="mt-6 space-y-2 border-y border-gray-200 py-5">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-sm text-gray-600">Harga sewa</span>
                  {rentPrice !== undefined ? (
                    <span>
                      <span className="text-2xl font-bold text-gray-900">
                        {formatRupiah(rentPrice)}
                      </span>
                      <span className="text-sm text-gray-600"> /hari</span>
                    </span>
                  ) : (
                    <span className="text-sm text-gray-400">Tidak disewakan</span>
                  )}
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-sm text-gray-600">Harga beli</span>
                  {sellPrice !== undefined ? (
                    <span className="text-lg font-semibold text-gray-900">
                      {formatRupiah(sellPrice)}
                    </span>
                  ) : (
                    <span className="text-sm text-gray-400">Tidak dijual</span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 pt-1 text-sm text-gray-600">
                  <Package className="h-4 w-4" />
                  Stok sewa {product.stok_sewa} · Stok jual {product.stok_jual}
                </div>
              </div>

              <div className="mt-6">
                <ProductActions
                  productId={product.product_id}
                  ownerId={product.owner_id}
                  rentPricePerDay={rentPrice}
                  sellPrice={sellPrice}
                  sellStock={product.stok_jual}
                  initialMode={mode === "beli" ? "beli" : "sewa"}
                  rentalRange={rentPrice !== undefined ? rentalRange : undefined}
                  buyerLocation={buyer}
                />
              </div>
            </div>
          </div>

          {/* Deskripsi */}
          <section className="mt-14 max-w-3xl">
            <h2 className="text-xl font-bold text-gray-900">Deskripsi</h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-gray-700">
              {product.deskripsi || "Pemilik belum menambahkan deskripsi."}
            </p>
          </section>

          {/* Ulasan */}
          <section className="mt-14 max-w-3xl">
            <h2 className="text-xl font-bold text-gray-900">
              Ulasan ({product.reviews.length})
            </h2>
            {product.reviews.length === 0 ? (
              <p className="mt-3 text-gray-600">
                Belum ada ulasan. Ulasan hanya bisa ditulis oleh pengguna yang
                sudah menyelesaikan transaksi.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-gray-200">
                {product.reviews.map((review) => (
                  <li key={review.review_id} className="py-4">
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-medium text-gray-900">
                        {review.user.fullname || review.user.name}
                      </span>
                      <span className="text-sm text-gray-500">
                        {formatDate(review.created_at)}
                      </span>
                    </div>
                    <div className="mt-1 flex" aria-label={`Rating ${review.rating} dari 5`}>
                      {Array.from({ length: 5 }).map((_, index) => (
                        <Star
                          key={index}
                          className={`h-4 w-4 ${
                            index < review.rating
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-gray-300"
                          }`}
                        />
                      ))}
                    </div>
                    {review.comment && (
                      <p className="mt-2 text-gray-700">{review.comment}</p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
