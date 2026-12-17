import type {
  ImagePresetKey,
  LiveOffer,
  VehicleModel,
} from "@/types/dealership";

export const IMAGE_BANK: Record<ImagePresetKey, string> = {
  bankHeroGold: "/assets/images/hero-gold.jpg",
  bank3502: "/assets/images/chetak-3502.jpg",
  bank3503: "/assets/images/chetak-3503.jpg",
  bankExploded: "/assets/images/exploded.jpg",
  bankCockpit: "/assets/images/cockpit.jpg",
  bankCrest: "/assets/images/crest.jpg",
  bankRedBike: "/assets/images/pulsar-red.jpg",
  bankBlueBike: "/assets/images/pulsar-blue.jpg",
  bankBlackBike: "/assets/images/bajaj-black.jpg",
};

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
    offer: "₹15,999* Down Pay",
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
    offer: "₹15,999* Down Pay",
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
    storage: "Easy Finance",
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
    storage: "Minimal Docs Loan",
    warranty: "Bajaj Standard",
    offer: "Showroom Offer",
    status: "Available",
    preset: "bankBlueBike",
    desc: "Iconic Pulsar performance lineup available at Bajaj Shree Auto Mhaswad with instant loan options.",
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
    offer: "Low Down Pay",
    status: "Available",
    preset: "bankBlackBike",
    desc: "Reliable daily commuters built for efficiency and comfort. Call our booking desk for live availability.",
  },
];

export const DEFAULT_OFFER: LiveOffer = {
  badge: "Dhamaka Offer",
  amount: "₹15,999*",
  subtext:
    "आता नवीन गाडी घेण्याचे स्वप्न होणार पूर्ण! आजच घरी न्या तुमची आवडती गाडी.",
  bannerText:
    "DHAMAKA OFFER: Bajaj Chetak Electric starting at ₹15,999* Down Payment • All Bajaj Motorcycles Available",
  bannerVisible: true,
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
