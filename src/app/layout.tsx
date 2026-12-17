import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource/playfair-display/600.css";
import "@fontsource/playfair-display/700.css";
import "@fontsource/playfair-display/800.css";
import "@fontsource/noto-sans-devanagari/500.css";
import "@fontsource/noto-sans-devanagari/700.css";
import "@fontsource/noto-sans-devanagari/800.css";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { DEALERSHIP } from "@/data/dealership";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://bajajshreeautomhaswad.example.com";

export const viewport: Viewport = {
  themeColor: "#0D0D0D",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Bajaj Shree Auto Mhaswad | Chetak Electric & Bajaj Motorcycles",
  description:
    "Bajaj Shree Auto Mhaswad — Chetak Electric 3502 & 3503 showcase, Bajaj motorcycles, interactive comparison, EMI estimator, and direct enquiry.",
  keywords: [
    "Bajaj Shree Auto Mhaswad",
    "Bajaj showroom Mhaswad",
    "Bajaj Chetak 3502 Mhaswad",
    "Bajaj Chetak 3503 Mhaswad",
    "Bajaj Pulsar Mhaswad",
    "Chetak Electric Satara",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: DEALERSHIP.name,
    title: "Bajaj Shree Auto Mhaswad | Chetak Electric & Bajaj Motorcycles",
    description:
      "Authorized Bajaj Showroom in Mhaswad. Explore Chetak 3502, Chetak 3503, and Bajaj motorcycles.",
    images: [{ url: "/assets/images/hero-gold.jpg" }],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const dealerJsonLd = {
  "@context": "https://schema.org",
  "@type": "MotorcycleDealer",
  name: DEALERSHIP.name,
  description:
    "Authorized Bajaj & Chetak Electric Showroom in Mhaswad, Dist. Satara.",
  url: siteUrl,
  telephone: "+91-7020991008",
  email: DEALERSHIP.email,
  image: `${siteUrl}/assets/images/crest.jpg`,
  founder: {
    "@type": "Person",
    name: DEALERSHIP.owner,
  },
  address: [
    {
      "@type": "PostalAddress",
      streetAddress:
        "Satara Pandharpur Road, Near Indian Oil Petrol Pump, Mayni Chowk",
      addressLocality: "Mhaswad",
      addressRegion: "Maharashtra",
      addressCountry: "IN",
    },
    {
      "@type": "PostalAddress",
      streetAddress: "S. No. 245/1, Pune-Satara Road",
      addressLocality: "Mhaswad",
      addressRegion: "Maharashtra",
      postalCode: "415509",
      addressCountry: "IN",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="antialiased selection:bg-[#C81D25] selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(dealerJsonLd) }}
        />
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
