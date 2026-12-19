import { put } from "@vercel/blob";

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/avif",
]);

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB

export type UploadValidationResult =
  | { ok: true }
  | { ok: false; code: "INVALID_FILE_TYPE" | "FILE_TOO_LARGE"; message: string };

export function validateUploadFile(file: {
  type: string;
  size: number;
}): UploadValidationResult {
  if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
    return {
      ok: false,
      code: "INVALID_FILE_TYPE",
      message: "Format gambar wajib PNG, JPG, WebP, atau AVIF.",
    };
  }

  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    return {
      ok: false,
      code: "FILE_TOO_LARGE",
      message: "Ukuran file maksimal 4 MB.",
    };
  }

  return { ok: true };
}

export async function uploadImageToBlob(
  file: File,
  folder: string,
): Promise<{ ok: true; url: string } | { ok: false; code: string; message: string }> {
  const validation = validateUploadFile({ type: file.type, size: file.size });
  if (!validation.ok) {
    return validation;
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return {
      ok: false,
      code: "BLOB_NOT_CONFIGURED",
      message:
        "BLOB_READ_WRITE_TOKEN belum dikonfigurasi di environment server.",
    };
  }

  const safeFolder = folder.replace(/[^a-z0-9-]/gi, "").toLowerCase() || "media";
  const ext = file.type.split("/")[1]?.replace("jpeg", "jpg") || "png";
  const filename = `ziebazoka/${safeFolder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const blob = await put(filename, file, {
    access: "public",
    contentType: file.type,
  });

  return { ok: true, url: blob.url };
}
