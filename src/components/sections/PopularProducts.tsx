import ProductCarousel from "@/components/products/ProductCarousel";
import {
  popularCameras,
  popularGears,
  popularOthers,
} from "@/lib/dummy-products";

export default function PopularProducts() {
  return (
    <section className="bg-white py-16">
      <div className="container mx-auto space-y-16 px-4">
        <ProductCarousel
          title="Kamera Populer"
          subtitle="Kamera yang paling sering disewa dan dibeli"
          products={popularCameras}
          seeAllHref="/catalog?category=camera"
        />
        <ProductCarousel
          title="Gear Populer"
          subtitle="Lensa, tripod, gimbal, dan lighting pilihan"
          products={popularGears}
          seeAllHref="/catalog?category=gear"
        />
        <ProductCarousel
          title="Lainnya"
          subtitle="Aksesoris pendukung untuk kebutuhan fotografimu"
          products={popularOthers}
          seeAllHref="/catalog?category=others"
        />
      </div>
    </section>
  );
}
