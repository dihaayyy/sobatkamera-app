import Header from "@/components/layouts/Header";
import HeroSection from "@/components/sections/HeroSection";
import FeaturesSection from "@/components/sections/FeatureSection";
import PopularCameras from "@/components/sections/PopularCameraSection";
import PopularCameraGears from "@/components/sections/PopularCameraGears";
import Footer from "@/components/layouts/Footer";
import HowToOrder from "@/components/sections/HowToOrder";
import ControlToAction from "@/components/sections/ControlToAction";

export default function Page() {
  return (
    <>
      <Header />
      <main>
        <HeroSection />
        <PopularCameras />
        <PopularCameraGears />
        <FeaturesSection />
        <HowToOrder />
        <ControlToAction />
      </main>
      <Footer />
    </>
  );
}
