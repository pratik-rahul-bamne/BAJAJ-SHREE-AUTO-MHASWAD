export type BikeCategory = "Electric" | "Sports" | "Street" | "Commuter";

export type BikeStatus =
  | "Available"
  | "Limited Stock"
  | "Coming Soon"
  | "Unavailable";

export type ImagePresetKey =
  | "bankHeroGold"
  | "bank3502"
  | "bank3503"
  | "bankExploded"
  | "bankCockpit"
  | "bankCrest"
  | "bankRedBike"
  | "bankBlueBike"
  | "bankBlackBike";

export type VehiclePhotoMime = "image/jpeg" | "image/png" | "image/webp";

export interface VehiclePhoto {
  id: string;
  vehicleId: string;
  url: string;
  fileName: string;
  mimeType: VehiclePhotoMime;
  size: number;
  isPrimary: boolean;
  createdAt: string;
}

export interface VehicleModel {
  id: string;
  name: string;
  category: BikeCategory;
  engine: string;
  range: string;
  speed: string;
  brakes: string;
  storage: string;
  warranty: string;
  price?: string;
  offer: string;
  status: BikeStatus;
  published?: boolean;
  preset: ImagePresetKey;
  desc: string;
  photos?: VehiclePhoto[];
}

export interface OfferCardItem {
  id: string;
  badge: string;
  title: string;
  modelName: string;
  image: string;
  imageAlt: string;
  description: string;
  benefits: string[];
  approvalNote: string;
  active?: boolean;
}

export interface LiveOffer {
  badge: string;
  amount: string;
  subtext: string;
  bannerText: string;
  bannerVisible: boolean;
  highlightVisible?: boolean;
  highlightEyebrow?: string;
  highlightTitle?: string;
  highlightSubtitle?: string;
  highlightCtaLabel?: string;
}

export interface DealershipContact {
  phoneDisplay: string;
  whatsappNumber: string;
  email: string;
  openingHours: string;
}

export type EnquiryStatus = "New" | "Contacted" | "Follow-up" | "Closed";

export interface EnquiryRecord {
  id: string;
  name: string;
  phone: string;
  model: string;
  color: string;
  message?: string;
  status?: EnquiryStatus;
  adminNote?: string;
  emailSent: boolean;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  action: string;
  ip: string;
  detail: string;
  createdAt: string;
}
