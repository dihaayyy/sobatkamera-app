import Link from "next/link";
import ProductCarousel from "@/components/products/ProductCarousel";
import { productService, toCardData } from "@/services/product.service";
import {
  popularCameras,
  popularGears,
  popularOthers,
} from "@/lib/dummy-products";
import type { ProductCardData, ProductListResponse } from "@/types/product";

type ProductGroup = {
  title: string;
  subtitle: string;
  kategori: string[];
  seeAllHref: string;
  fallback: ProductCardData[];
};

const groups: ProductGroup[] = [
  {
    title: "Kamera Populer",
    subtitle: "Kamera, action cam, dan drone yang paling banyak diulas",
    kategori: ["kamera", "action-cam", "drone"],
    seeAllHref: "/catalog?category=kamera",
    fallback: popularCameras,
  },
  {
    title: "Gear Populer",
    subtitle: "Lensa, tripod, gimbal, lighting, dan audio pilihan",
    kategori: ["lensa", "tripod", "gimbal", "lighting", "audio"],
    seeAllHref: "/catalog?category=lensa",
    fallback: popularGears,
  },
  {
    title: "Lainnya",
    subtitle: "Aksesoris pendukung untuk kebutuhan fotografimu",
    kategori: ["baterai", "memori", "tas", "lainnya"],
    seeAllHref: "/catalog?category=lainnya",
    fallback: popularOthers,
  },
];

const ITEMS_PER_GROUP = 10;
const REVALIDATE_SECONDS = 60;

async function fetchGroup(kategori: string[]) {
  const results = await Promise.allSettled(
    kategori.map((slug) =>
      productService.list(
        { kategori: slug, limit: ITEMS_PER_GROUP },
        { token: null, revalidate: REVALIDATE_SECONDS }
      )
    )
  );

  const fulfilled = results.filter(
    (result): result is PromiseFulfilledResult<ProductListResponse> =>
      result.status === "fulfilled"
  );
  if (fulfilled.length === 0) return null; // semua request gagal

  return fulfilled
    .flatMap((result) => result.value.products)
    .map(toCardData)
    .sort((a, b) => b.reviewCount - a.reviewCount || b.rating - a.rating)
    .slice(0, ITEMS_PER_GROUP);
}

export default async function PopularProducts() {
  const fetched = await Promise.all(groups.map((group) => fetchGroup(group.kategori)));
  const apiUnavailable = fetched.every((products) => products === null);
  const useDummy = apiUnavailable && process.env.NODE_ENV !== "production";

  const sections = groups
    .map((group, index) => ({
      ...group,
      products: useDummy ? group.fallback : fetched[index] ?? [],
    }))
    .filter((group) => group.products.length > 0);

  return (
    <section className="bg-white py-16">
      <div className="container mx-auto space-y-16 px-4">
        {useDummy && (
          <p className="rounded-lg border border-yellow-300 bg-yellow-50 px-4 py-3 text-sm text-yellow-800">
            Mode development: backend tidak bisa dihubungi, jadi yang tampil
            adalah data dummy.
          </p>
        )}

        {sections.map((group) => (
          <ProductCarousel
            key={group.title}
            title={group.title}
            subtitle={group.subtitle}
            products={group.products}
            seeAllHref={group.seeAllHref}
          />
        ))}

        {sections.length === 0 && (
          <div className="rounded-2xl border border-dashed border-gray-300 px-6 py-12 text-center">
            <h2 className="text-xl font-bold text-gray-900">
              {apiUnavailable
                ? "Produk sedang tidak bisa dimuat"
                : "Belum ada produk yang tayang"}
            </h2>
            <p className="mt-2 text-gray-600">
              {apiUnavailable
                ? "Coba muat ulang halaman ini beberapa saat lagi."
                : "Jadilah yang pertama menyewakan peralatanmu di SobatKamera."}
            </p>
            {!apiUnavailable && (
              <Link
                href="/store/activate"
                className="mt-6 inline-block rounded-lg bg-black px-5 py-2.5 font-medium text-white hover:bg-gray-800"
              >
                Mulai Sewakan
              </Link>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
