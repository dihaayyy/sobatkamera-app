import Header from "@/components/layouts/Header";
import HeroSection from "@/components/sections/HeroSection";
import FeaturesSection from "@/components/sections/FeatureSection";
import CategorySection from "@/components/sections/CategorySection";
import PopularProducts from "@/components/sections/PopularProducts";
import Footer from "@/components/layouts/Footer";
import HowToOrder from "@/components/sections/HowToOrder";
import ControlToAction from "@/components/sections/ControlToAction";

export default function Page() {
  return (
    <>
      <Header />
      <main>
        <HeroSection />
        <CategorySection />
        <PopularProducts />
        <FeaturesSection />
        <HowToOrder />
        <ControlToAction />
      </main>
      <Footer />
    </>
  );
}
