export type BikeCategory = "Electric" | "Sports" | "Street" | "Commuter";

export type BikeStatus = "Available" | "Limited Stock" | "Coming Soon";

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
  offer: string;
  status: BikeStatus;
  preset: ImagePresetKey;
  desc: string;
}

export interface LiveOffer {
  badge: string;
  amount: string;
  subtext: string;
  bannerText: string;
  bannerVisible: boolean;
}

export interface EnquiryRecord {
  id: string;
  name: string;
  phone: string;
  model: string;
  color: string;
  message?: string;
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
