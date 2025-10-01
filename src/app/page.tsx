import Header from "@/components/layouts/Header";
import HeroSection from "@/components/sections/HeroSection";
import FeaturesSection from "@/components/sections/FeatureSection";
import PopularCameras from "@/components/sections/PopularCameraSection";
import Footer from "@/components/layouts/Footer";

export default function Page() {
  return (
    <>
      <Header />
      <main>
        <HeroSection />
        <FeaturesSection />
        <PopularCameras />
      </main>
      <Footer />
    </>
  );
}
