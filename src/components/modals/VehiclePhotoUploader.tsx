"use client";

import { useRef, useState, type DragEvent } from "react";
import { ImagePlus, RefreshCw, Star, Trash2, Upload } from "lucide-react";
import { normalizeVehiclePhotosPrimary } from "@/lib/vehicleMedia";
import type { BikeCategory, VehiclePhoto } from "@/types/dealership";

const ACCEPTED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);
const ACCEPTED_EXT_RE = /\.(jpe?g|png|webp)$/i;
const MAX_FILE_BYTES = 4 * 1024 * 1024;
const MAX_PHOTOS_PER_VEHICLE = 12;

interface VehiclePhotoUploaderProps {
  vehicleId: string;
  category: BikeCategory;
  photos: VehiclePhoto[];
  savedPhotoIds: Set<string>;
  fallbackSrc: string;
  onChange: (nextPhotos: VehiclePhoto[]) => void;
  onNotify?: (msg: string) => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export function VehiclePhotoUploader({
  vehicleId,
  category,
  photos,
  savedPhotoIds,
  fallbackSrc,
  onChange,
  onNotify,
}: VehiclePhotoUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const [replaceTargetId, setReplaceTargetId] = useState<string | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadLabel, setUploadLabel] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function validateClientFiles(files: File[]): string | null {
    for (const file of files) {
      const mimeOk = file.type
        ? ACCEPTED_TYPES.has(file.type.toLowerCase())
        : ACCEPTED_EXT_RE.test(file.name);
      if (!mimeOk) {
        return `"${file.name}" is not supported. Please select JPG, JPEG, PNG, or WEBP images.`;
      }
      if (file.size <= 0) {
        return `"${file.name}" is empty.`;
      }
      if (file.size > MAX_FILE_BYTES) {
        return `"${file.name}" is too large (${formatFileSize(file.size)}). Max 4 MB per photo.`;
      }
    }
    return null;
  }

  function uploadFilesToServer(files: File[]): Promise<VehiclePhoto[]> {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      if (vehicleId) {
        formData.append("vehicleId", vehicleId);
      }
      for (const file of files) {
        formData.append("files", file);
      }

      const xhr = new XMLHttpRequest();
      xhr.open("POST", "/api/vehicle-photos", true);

      xhr.upload.onprogress = (evt) => {
        if (evt.lengthComputable && evt.total > 0) {
          const pct = Math.min(99, Math.round((evt.loaded / evt.total) * 100));
          setUploadProgress(pct);
        }
      };

      xhr.onload = () => {
        let parsed: { ok?: boolean; photos?: VehiclePhoto[]; error?: string } | null =
          null;
        try {
          parsed = JSON.parse(xhr.responseText);
        } catch {
          parsed = null;
        }
        if (xhr.status >= 200 && xhr.status < 300 && parsed?.ok && parsed.photos) {
          setUploadProgress(100);
          resolve(parsed.photos);
        } else {
          reject(
            new Error(parsed?.error || `Upload failed (HTTP ${xhr.status}).`)
          );
        }
      };

      xhr.onerror = () => {
        reject(new Error("Network error while uploading vehicle photos."));
      };

      xhr.send(formData);
    });
  }

  async function cleanupDraftPhotoIfUnsaved(photoId: string) {
    if (savedPhotoIds.has(photoId)) return;
    await fetch(`/api/vehicle-photos?id=${encodeURIComponent(photoId)}`, {
      method: "DELETE",
    }).catch(() => undefined);
  }

  async function handleAddFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setErrorMsg(null);

    const files = Array.from(fileList);
    if (photos.length + files.length > MAX_PHOTOS_PER_VEHICLE) {
      setErrorMsg(
        `Maximum ${MAX_PHOTOS_PER_VEHICLE} photos per vehicle. You can add ${Math.max(0, MAX_PHOTOS_PER_VEHICLE - photos.length)} more.`
      );
      return;
    }

    const validationError = validateClientFiles(files);
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setUploading(true);
    setUploadProgress(5);
    setUploadLabel(
      `Uploading ${files.length} photo${files.length > 1 ? "s" : ""}...`
    );

    try {
      const uploaded = await uploadFilesToServer(files);
      const merged = normalizeVehiclePhotosPrimary([...photos, ...uploaded]);
      onChange(merged);
      onNotify?.(
        `${uploaded.length} vehicle photo${uploaded.length > 1 ? "s" : ""} ready — click Save Model to publish.`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Unable to upload selected photos."
      );
    } finally {
      setUploading(false);
      setUploadProgress(0);
      setUploadLabel("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  async function handleReplaceFile(fileList: FileList | null) {
    const targetId = replaceTargetId;
    setReplaceTargetId(null);
    if (!targetId || !fileList || fileList.length === 0) return;
    setErrorMsg(null);

    const file = fileList[0];
    const validationError = validateClientFiles([file]);
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setUploading(true);
    setUploadProgress(10);
    setUploadLabel(`Replacing photo with "${file.name}"...`);

    try {
      const uploaded = await uploadFilesToServer([file]);
      const replacement = uploaded[0];
      if (!replacement) {
        throw new Error("Server did not return replacement photo.");
      }

      const next = photos.map((photo) =>
        photo.id === targetId
          ? { ...replacement, isPrimary: photo.isPrimary }
          : photo
      );
      onChange(normalizeVehiclePhotosPrimary(next));
      await cleanupDraftPhotoIfUnsaved(targetId);
      onNotify?.("Photo replaced — click Save Model to update live.");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Unable to replace photo."
      );
    } finally {
      setUploading(false);
      setUploadProgress(0);
      setUploadLabel("");
      if (replaceInputRef.current) {
        replaceInputRef.current.value = "";
      }
    }
  }

  function handleSetPrimary(photoId: string) {
    const next = photos.map((p) => ({
      ...p,
      isPrimary: p.id === photoId,
    }));
    onChange(next);
  }

  async function handleRemovePhoto(photoId: string) {
    const next = normalizeVehiclePhotosPrimary(
      photos.filter((p) => p.id !== photoId)
    );
    onChange(next);
    await cleanupDraftPhotoIfUnsaved(photoId);
  }

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    if (!uploading) setIsDragging(true);
  }

  function handleDragLeave(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (uploading) return;
    handleAddFiles(e.dataTransfer.files);
  }

  return (
    <div className="p-4 bg-[#0D0D0D] border border-white/15 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#C6922B]">
            Vehicle Photos ({category === "Electric" ? "Scooters & EV" : "Bikes & Motorcycles"})
          </label>
          <p className="text-[11px] text-neutral-400 mt-0.5">
            JPG, JPEG, PNG or WEBP (max 4 MB each, up to {MAX_PHOTOS_PER_VEHICLE} photos). Select a Primary cover photo below.
          </p>
        </div>

        <button
          type="button"
          disabled={uploading || photos.length >= MAX_PHOTOS_PER_VEHICLE}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#073B91] hover:bg-[#0A4CB8] disabled:opacity-50 text-white text-[11px] font-bold uppercase tracking-wider border border-white/15 cursor-pointer transition-colors"
        >
          <Upload className="w-3.5 h-3.5" />
          Upload Vehicle Photos
        </button>
      </div>

      {/* Hidden inputs for adding & replacing */}
      <input
        ref={fileInputRef}
        id="vehiclePhotosInput"
        type="file"
        multiple
        accept="image/jpeg,image/jpg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        onChange={(e) => handleAddFiles(e.target.files)}
        className="hidden"
      />
      <input
        ref={replaceInputRef}
        id="vehiclePhotoReplaceInput"
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        onChange={(e) => handleReplaceFile(e.target.files)}
        className="hidden"
      />

      {/* Drag & drop area */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => {
          if (!uploading && photos.length < MAX_PHOTOS_PER_VEHICLE) {
            fileInputRef.current?.click();
          }
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !uploading) {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        className={`border border-dashed p-4 text-center transition-colors cursor-pointer ${
          isDragging
            ? "border-[#16C8E5] bg-[#073B91]/20"
            : "border-white/25 hover:border-[#C6922B]/70 bg-[#141414]"
        }`}
      >
        <div className="flex flex-col items-center justify-center gap-1.5 text-neutral-300">
          <ImagePlus className="w-5 h-5 text-[#C6922B]" />
          <div className="text-xs font-semibold">
            Drag &amp; drop Bike or Scooter photos here, or click to browse
          </div>
          <div className="text-[10px] text-neutral-400">
            {photos.length} / {MAX_PHOTOS_PER_VEHICLE} photos attached
          </div>
        </div>
      </div>

      {/* Upload progress indicator */}
      {uploading && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-neutral-300">
            <span>{uploadLabel || "Uploading..."}</span>
            <span className="font-bold text-[#16C8E5] tabular-nums">
              {uploadProgress}%
            </span>
          </div>
          <div className="w-full h-1.5 bg-white/10 overflow-hidden">
            <div
              className="h-full bg-[#16C8E5] transition-all duration-150"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Validation / upload error */}
      {errorMsg && (
        <div className="px-3 py-2 bg-red-950/60 border border-red-400/40 text-xs text-red-200">
          {errorMsg}
        </div>
      )}

      {/* Preview Gallery */}
      {photos.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
          {photos.map((photo, idx) => (
            <div
              key={photo.id}
              className={`bg-[#141414] border p-2.5 flex flex-col gap-2 ${
                photo.isPrimary ? "border-[#C6922B]" : "border-white/15"
              }`}
            >
              <div className="relative bg-[#0D0D0D] border border-white/10 aspect-[16/10] flex items-center justify-center overflow-hidden">
                <img
                  src={photo.url}
                  alt={photo.fileName || `Vehicle photo ${idx + 1}`}
                  className="w-full h-full object-contain"
                />
                {photo.isPrimary && (
                  <span className="absolute top-1.5 left-1.5 inline-flex items-center gap-1 bg-[#C6922B] text-black px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider">
                    <Star className="w-2.5 h-2.5 fill-current" />
                    Primary Cover
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 text-[10px] text-neutral-400">
                <span className="truncate font-medium text-neutral-200">
                  {photo.fileName}
                </span>
                <span className="shrink-0 tabular-nums">
                  {formatFileSize(photo.size)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {!photo.isPrimary && (
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => handleSetPrimary(photo.id)}
                    className="px-2 py-1 border border-[#C6922B]/50 text-[#C6922B] hover:bg-[#C6922B]/15 text-[10px] font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Set Primary
                  </button>
                )}
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => {
                    setReplaceTargetId(photo.id);
                    replaceInputRef.current?.click();
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 border border-white/20 text-neutral-200 hover:border-white/50 text-[10px] font-bold uppercase tracking-wider cursor-pointer"
                >
                  <RefreshCw className="w-2.5 h-2.5" />
                  Replace
                </button>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => handleRemovePhoto(photo.id)}
                  className="ml-auto inline-flex items-center gap-1 px-2 py-1 border border-red-400/40 text-red-300 hover:bg-red-500/15 text-[10px] font-bold uppercase tracking-wider cursor-pointer"
                >
                  <Trash2 className="w-2.5 h-2.5" />
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-3 p-2.5 bg-[#141414] border border-white/10 text-[11px] text-neutral-400">
          <img
            src={fallbackSrc}
            alt="Fallback preset studio image"
            className="w-12 h-9 object-contain bg-[#0D0D0D] border border-white/10 shrink-0"
          />
          <span>
            No custom photos uploaded yet. The selected Studio Fallback Preset above will be displayed until photos are uploaded.
          </span>
        </div>
      )}
    </div>
  );
}
