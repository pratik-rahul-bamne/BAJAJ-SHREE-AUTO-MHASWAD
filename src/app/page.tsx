import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/sections/HeroSection";
import { OverviewSection } from "@/components/sections/OverviewSection";
import { AboutVisionSection } from "@/components/sections/AboutVisionSection";
import { ModelsCatalogSection } from "@/components/sections/ModelsCatalogSection";
import { ShowcaseOffersSection } from "@/components/sections/ShowcaseOffersSection";
import { GallerySection } from "@/components/sections/GallerySection";
import { ContactSection } from "@/components/sections/ContactSection";
import { LightboxModal } from "@/components/modals/LightboxModal";
import { AdminModal } from "@/components/modals/AdminModal";
import { BookingModal } from "@/components/modals/BookingModal";

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <HeroSection />
        <OverviewSection />
        <AboutVisionSection />
        <ModelsCatalogSection />
        <ShowcaseOffersSection />
        <GallerySection />
        <ContactSection />
      </main>
      <Footer />
      <LightboxModal />
      <AdminModal />
      <BookingModal />
    </>
  );
}
