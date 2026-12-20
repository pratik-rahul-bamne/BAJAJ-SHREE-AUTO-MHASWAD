import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/sections/HeroSection";
import { OfferHighlightBanner } from "@/components/sections/OfferHighlightBanner";
import { OverviewSection } from "@/components/sections/OverviewSection";
import { AboutVisionSection } from "@/components/sections/AboutVisionSection";
import { ModelsCatalogSection } from "@/components/sections/ModelsCatalogSection";
import { ShowcaseOffersSection } from "@/components/sections/ShowcaseOffersSection";
import { OffersSection } from "@/components/sections/OffersSection";
import { FinanceSection } from "@/components/sections/FinanceSection";
import { GallerySection } from "@/components/sections/GallerySection";
import { ContactSection } from "@/components/sections/ContactSection";
import { LightboxModal } from "@/components/modals/LightboxModal";
import { AdminModal } from "@/components/modals/AdminModal";
import { BookingModal } from "@/components/modals/BookingModal";
import { VehicleDetailModal } from "@/components/modals/VehicleDetailModal";

export default function HomePage() {
  return (
    <>
      <Header />
      <main id="main-content" tabIndex={-1}>
        <HeroSection />
        <OfferHighlightBanner />
        <OverviewSection />
        <AboutVisionSection />
        <ModelsCatalogSection />
        <ShowcaseOffersSection />
        <OffersSection />
        <FinanceSection />
        <GallerySection />
        <ContactSection />
      </main>
      <Footer />
      <LightboxModal />
      <VehicleDetailModal />
      <AdminModal />
      <BookingModal />
    </>
  );
}
