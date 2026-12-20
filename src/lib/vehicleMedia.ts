import { IMAGE_BANK } from "@/data/defaults";
import type { VehicleModel, VehiclePhoto } from "@/types/dealership";

export function getFallbackVehicleImage(model: Pick<VehicleModel, "preset">): string {
  return IMAGE_BANK[model.preset] || IMAGE_BANK.bankRedBike;
}

export function normalizeVehiclePhotosPrimary(
  photos: VehiclePhoto[]
): VehiclePhoto[] {
  if (photos.length === 0) return [];
  const firstPrimaryIdx = photos.findIndex((p) => p.isPrimary);
  const activeIdx = firstPrimaryIdx >= 0 ? firstPrimaryIdx : 0;
  return photos.map((photo, idx) => ({
    ...photo,
    isPrimary: idx === activeIdx,
  }));
}

export function getOrderedVehiclePhotos(
  model: Pick<VehicleModel, "photos">
): VehiclePhoto[] {
  if (!Array.isArray(model.photos) || model.photos.length === 0) return [];
  const seen = new Set<string>();
  const valid: VehiclePhoto[] = [];
  for (const photo of model.photos) {
    if (
      photo &&
      typeof photo.id === "string" &&
      typeof photo.url === "string" &&
      photo.url.startsWith("/api/vehicle-photos/") &&
      !seen.has(photo.id)
    ) {
      seen.add(photo.id);
      valid.push(photo);
    }
  }
  const normalized = normalizeVehiclePhotosPrimary(valid);
  return [...normalized].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));
}

export function getVehiclePrimaryImage(
  model: Pick<VehicleModel, "preset" | "photos">
): string {
  const ordered = getOrderedVehiclePhotos(model);
  if (ordered.length > 0) {
    return ordered[0].url;
  }
  return getFallbackVehicleImage(model);
}

export function getVehicleGalleryImages(
  model: Pick<VehicleModel, "preset" | "photos">
): string[] {
  const ordered = getOrderedVehiclePhotos(model);
  if (ordered.length > 0) {
    return ordered.map((p) => p.url);
  }
  return [getFallbackVehicleImage(model)];
}
