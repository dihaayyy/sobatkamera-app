import type { Metadata } from "next";
import Link from "next/link";
import { Heart } from "lucide-react";
import Header from "@/components/layouts/Header";
import Footer from "@/components/layouts/Footer";
import { EmptyState, ErrorState, Pagination, pageParam } from "@/components/store/StoreUI";
import WishlistGrid, { type WishlistEntry } from "@/components/wishlist/WishlistGrid";
import { ApiError } from "@/lib/api";
import { getCategory } from "@/lib/categories";
import { getServerToken, redirectIfUnauthorized } from "@/lib/server-auth";
import { navbarService } from "@/services/navbar.service";
import { averageRating, toNumber } from "@/services/product.service";
import type { ApiWishlistItem } from "@/types/navbar-api";
import type { PaginationMeta } from "@/types/product";

export const metadata: Metadata = { title: "Wishlist - SobatKamera" };

const PAGE_SIZE = 20;

function toEntry({ product }: ApiWishlistItem): WishlistEntry {
  const available = product.status === "published";
  const store = product.owner.store;
  return {
    unavailable: !available,
    card: {
      id: product.product_id,
      name: product.nama_kamera,
      category: getCategory(product.kategori)?.label ?? "Lainnya",
      image: product.gambar ?? undefined,
      owner: store?.nama_toko ?? product.owner.name,
      city: store && store.kota !== "-" ? store.kota : undefined,
      rating: averageRating(product),
      reviewCount: product.reviews.length,
      // Produk yang tidak tersedia tidak bisa disewa/dibeli dari kartu
      rentPricePerDay:
        available && product.stok_sewa > 0 ? toNumber(product.harga_sewa_per_hari) : undefined,
      sellPrice:
        available && product.stok_jual > 0 ? toNumber(product.harga_jual) : undefined,
    },
  };
}

type SearchParams = Record<string, string | string[] | undefined>;

export default async function WishlistPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const page = pageParam((await searchParams).page);
  const hrefForPage = (next: number) => (next > 1 ? `/wishlist?page=${next}` : "/wishlist");

  let entries: WishlistEntry[] = [];
  let meta: PaginationMeta | null = null;
  let errorMessage: string | null = null;
  try {
    const result = await navbarService.wishlist({ page, limit: PAGE_SIZE }, await getServerToken());
    entries = result.items.map(toEntry);
    meta = result.meta;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirectIfUnauthorized(error, hrefForPage(page));
    }
    errorMessage = error instanceof ApiError ? error.message : "Gagal memuat wishlist.";
  }

  return (
    <>
      <Header />
      <main className="min-h-screen bg-white pt-36 pb-20 md:pt-24">
        <div className="container mx-auto px-4">
          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">Wishlist</h1>
          <p className="mt-1 text-gray-600">
            {meta && meta.total > 0
              ? `${meta.total} produk yang kamu simpan`
              : "Simpan kamera incaranmu di sini supaya mudah ditemukan lagi."}
          </p>

          <div className="mt-8">
            {errorMessage ? (
              <ErrorState message={errorMessage} />
            ) : entries.length === 0 ? (
              <EmptyState
                icon={Heart}
                title="Wishlist-mu masih kosong"
                description="Tekan ikon hati di halaman produk untuk menyimpannya di sini."
                action={
                  <Link
                    href="/catalog"
                    className="inline-flex h-10 items-center rounded-xl bg-black px-4 text-sm font-medium text-white hover:bg-gray-800"
                  >
                    Jelajahi katalog
                  </Link>
                }
              />
            ) : (
              <>
                <WishlistGrid entries={entries} />
                {meta && <Pagination meta={meta} hrefForPage={hrefForPage} />}
              </>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
