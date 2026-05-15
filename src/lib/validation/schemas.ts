import { z } from "zod";
import type { AppError } from "../../types";

export const acceptedMimeTypes = ["image/jpeg", "image/png", "image/webp"] as const;
export const maxUploadMb = Number(import.meta.env.VITE_MAX_UPLOAD_MB ?? 8);
export const maxUploadBytes = maxUploadMb * 1024 * 1024;

export const fileSchema = z
  .instanceof(File)
  .refine((file) => acceptedMimeTypes.includes(file.type as (typeof acceptedMimeTypes)[number]), {
    message: "Please upload a JPEG, PNG, or WebP image."
  })
  .refine((file) => file.size <= maxUploadBytes, {
    message: `Please upload an image under ${maxUploadMb} MB.`
  });

export function validateImageFile(file: File): AppError | null {
  const result = fileSchema.safeParse(file);
  if (result.success) return null;
  return {
    code: result.error.issues[0]?.code ?? "INVALID_FILE",
    userMessage: result.error.issues[0]?.message ?? "Please choose a supported image file.",
    recoveryAction: "Choose a JPEG, PNG, or WebP photo and try again."
  };
}
