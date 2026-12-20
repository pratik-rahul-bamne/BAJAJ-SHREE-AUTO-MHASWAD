import { DEALERSHIP } from "@/data/dealership";
import type {
  DealershipContact,
  ImagePresetKey,
  LiveOffer,
  OfferCardItem,
  VehicleModel,
} from "@/types/dealership";

export const IMAGE_BANK: Record<ImagePresetKey, string> = {
  bankHeroGold: "/assets/images/hero-gold.jpg",
  bank3502: "/assets/images/chetak-3502.jpg",
  bank3503: "/assets/images/chetak-3503.jpg",
  bankExploded: "/assets/images/exploded.jpg",
  bankCockpit: "/assets/images/cockpit.jpg",
  bankCrest: "/assets/images/shree-auto-logo.webp",
  bankRedBike: "/assets/images/pulsar-red.jpg",
  bankBlueBike: "/assets/images/pulsar-blue.jpg",
  bankBlackBike: "/assets/images/bajaj-black.jpg",
};

export const OFFER_CARDS: OfferCardItem[] = [
  {
    id: "offer-chetak-3502",
    badge: "Chetak 3502 • Showroom Placeholder",
    title: "Chetak 3502 Dealership Offer",
    modelName: "Bajaj Chetak 3502",
    image: "/assets/images/chetak-3502.jpg",
    imageAlt: "Bajaj Chetak 3502 Electric Scooter at Shree Auto Mhaswad",
    description:
      "Editable offer placeholder for Chetak 3502. Confirm current showroom booking terms and dealership-approved benefits directly with our team.",
    benefits: [
      "Priority showroom booking enquiry & colour guidance",
      "Verified 153 km* IDC range & 3.5 kWh Li-ion specification briefing",
      "On-spot finance desk consultation at Mhaswad showroom",
    ],
    approvalNote:
      "Dealership-approved offer confirmation required before final booking.",
    active: true,
  },
  {
    id: "offer-chetak-3503",
    badge: "Chetak 3503 • Showroom Placeholder",
    title: "Chetak 3503 Electric Showcase Offer",
    modelName: "Bajaj Chetak 3503",
    image: "/assets/images/chetak-3503.jpg",
    imageAlt: "Bajaj Chetak 3503 Cyber White Electric Scooter",
    description:
      "Editable offer placeholder for Chetak 3503. Contact our Mhaswad sales desk to verify active dealership offers and delivery timelines.",
    benefits: [
      "Full steel body & 35L under-seat storage inspection",
      "Assistance with documentation & showroom finance team",
      "Direct WhatsApp quote from Shree Auto booking executives",
    ],
    approvalNote:
      "Dealership-approved offer confirmation required; contact showroom for latest details.",
    active: true,
  },
  {
    id: "offer-bajaj-motorcycles",
    badge: "Motorcycles • Showroom Placeholder",
    title: "Bajaj Motorcycles & Commuter Benefits",
    modelName: "Bajaj Pulsar N150",
    image: "/assets/images/pulsar-red.jpg",
    imageAlt: "Bajaj Pulsar N150 Motorcycle Showcase",
    description:
      "Editable offer placeholder covering Pulsar N150, Pulsar Series, and commuter motorcycles. Speak with our team for current dealership schemes.",
    benefits: [
      "Live showroom availability check across Mhaswad branches",
      "Model comparison & variant walk-through with booking staff",
      "Dedicated finance team guidance from enquiry to delivery",
    ],
    approvalNote:
      "Dealership-approved offer confirmation required; schemes vary by model and date.",
    active: true,
  },
];

export const DEFAULT_MODELS: VehicleModel[] = [
  {
    id: "chetak-3502",
    name: "Bajaj Chetak 3502",
    category: "Electric",
    engine: "3.5 kWh Li-ion",
    range: "153 km* IDC",
    speed: "73–80 km/h",
    brakes: "Front Disc CBS",
    storage: '35L • 5" TFT',
    warranty: "3 Yr / 50,000 km",
    offer: "Showroom Offer",
    status: "Available",
    preset: "bank3502",
    desc: "All-metal IP67 steel body with turn-by-turn navigation, Eco & Sport modes, and Hill Hold Assist.",
  },
  {
    id: "chetak-3503",
    name: "Bajaj Chetak 3503",
    category: "Electric",
    engine: "3.5 kWh Li-ion",
    range: "151 km* IDC",
    speed: "70 km/h",
    brakes: "130mm Drum CBS",
    storage: "35L • Bluetooth",
    warranty: "3 Yr / 50,000 km",
    offer: "Showroom Offer",
    status: "Available",
    preset: "bank3503",
    desc: "Full steel body, call/message & music alerts, Reverse Mode, and effortless everyday charging.",
  },
  {
    id: "pulsar-n150",
    name: "Bajaj Pulsar N150",
    category: "Sports",
    engine: "Bajaj Motorcycle",
    range: "Showroom Stock",
    speed: "Streetfighter",
    brakes: "Ask Showroom",
    storage: "Finance Desk Ready",
    warranty: "Bajaj Standard",
    offer: "Finance Ready",
    status: "Available",
    preset: "bankRedBike",
    desc: "Aggressive naked streetfighter styling available for booking and finance enquiry in Mhaswad.",
  },
  {
    id: "pulsar-series",
    name: "Bajaj Pulsar Series",
    category: "Street",
    engine: "Performance Line",
    range: "Multiple Variants",
    speed: "Sporty Tuning",
    brakes: "Ask Showroom",
    storage: "Showroom Support",
    warranty: "Bajaj Standard",
    offer: "Showroom Offer",
    status: "Available",
    preset: "bankBlueBike",
    desc: "Iconic Pulsar performance lineup available at Bajaj Shree Auto Mhaswad with dealership finance guidance.",
  },
  {
    id: "bajaj-commuter",
    name: "Bajaj Street & Commuter",
    category: "Commuter",
    engine: "Everyday Mileage",
    range: "Multiple Variants",
    speed: "City & Highway",
    brakes: "Ask Showroom",
    storage: "Shriram Finance",
    warranty: "Bajaj Standard",
    offer: "Showroom Offer",
    status: "Available",
    preset: "bankBlackBike",
    desc: "Reliable daily commuters built for efficiency and comfort. Call our booking desk for live availability.",
  },
];

export const DEFAULT_OFFER: LiveOffer = {
  badge: "Showroom Offer Notice",
  amount: "Confirm Offer at Showroom",
  subtext:
    "Editable offer details — contact Bajaj Shree Auto, Mhaswad for dealership-approved offers on Chetak Electric & Bajaj motorcycles.",
  bannerText:
    "EXCLUSIVE OFFERS AT SHREE AUTO • Explore the latest dealership offers & finance assistance in Mhaswad",
  bannerVisible: true,
  highlightVisible: true,
  highlightEyebrow: "Bajaj Shree Auto • Mhaswad",
  highlightTitle: "EXCLUSIVE OFFERS AT SHREE AUTO",
  highlightSubtitle: "Explore the latest offers on Bajaj two-wheelers.",
  highlightCtaLabel: "View All Offers",
};

export const DEFAULT_CONTACT: DealershipContact = {
  phoneDisplay: DEALERSHIP.phoneDisplay,
  whatsappNumber: DEALERSHIP.whatsappNumber,
  email: DEALERSHIP.email,
  openingHours: "Mon – Sat: 9:30 AM – 7:30 PM • Confirm holiday hours by call",
};

export interface GalleryItem {
  series: string;
  title: string;
  cat: "ELECTRIC" | "MOTORCYCLES" | "STUDIO" | "COCKPIT";
  bank: ImagePresetKey;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    series: "CHETAK ELECTRIC",
    title: "Chetak Studio Gold",
    cat: "STUDIO",
    bank: "bankHeroGold",
  },
  {
    series: "CHETAK 35 SERIES",
    title: "Chetak 3502",
    cat: "ELECTRIC",
    bank: "bank3502",
  },
  {
    series: "CHETAK 35 SERIES",
    title: "Chetak 3503",
    cat: "ELECTRIC",
    bank: "bank3503",
  },
  {
    series: "ENGINEERING",
    title: "Exploded Architecture",
    cat: "STUDIO",
    bank: "bankExploded",
  },
  {
    series: "SMART CONSOLE",
    title: "TFT Digital Cockpit",
    cat: "COCKPIT",
    bank: "bankCockpit",
  },
  {
    series: "BAJAJ MOTORCYCLES",
    title: "Pulsar N150",
    cat: "MOTORCYCLES",
    bank: "bankRedBike",
  },
  {
    series: "BAJAJ MOTORCYCLES",
    title: "Pulsar Series",
    cat: "MOTORCYCLES",
    bank: "bankBlueBike",
  },
  {
    series: "BAJAJ MOTORCYCLES",
    title: "Street & Commuter",
    cat: "MOTORCYCLES",
    bank: "bankBlackBike",
  },
];
