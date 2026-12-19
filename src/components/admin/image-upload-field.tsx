"use client";

import { ImageIcon, Loader2, Trash2, Upload } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

interface ImageUploadFieldProps {
  label: string;
  value: string | null;
  onChange: (nextUrl: string | null) => void;
  folder: string;
  helperText?: string;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  folder,
  helperText,
}: ImageUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const json = (await response.json()) as {
        data?: { url: string };
        error?: { message: string };
      };

      if (!response.ok || !json.data?.url) {
        setError(json.error?.message ?? "Gagal mengunggah gambar.");
        return;
      }

      onChange(json.data.url);
    } catch {
      setError("Koneksi terputus saat mengunggah gambar.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold uppercase tracking-wider text-text-muted">
        {label}
      </label>

      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-surface/50 p-3.5">
        {value ? (
          <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-border bg-background">
            <Image
              src={value}
              alt={label}
              fill
              sizes="96px"
              className="object-cover"
            />
          </div>
        ) : (
          <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded-lg border border-dashed border-border bg-background text-text-muted">
            <ImageIcon className="h-5 w-5" aria-hidden="true" />
          </div>
        )}

        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-text-on-primary transition-colors hover:bg-primary-hover">
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{uploading ? "Mengunggah..." : "Unggah Gambar"}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/avif"
                onChange={handleFileChange}
                disabled={uploading}
                className="sr-only"
              />
            </label>

            {value ? (
              <button
                type="button"
                onClick={() => onChange(null)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-xs font-semibold text-error transition-colors hover:bg-error/5"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Hapus
              </button>
            ) : null}
          </div>

          <input
            type="text"
            value={value ?? ""}
            onChange={(e) => onChange(e.target.value.trim() || null)}
            placeholder="/images/... atau URL Vercel Blob"
            className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs text-primary focus:border-accent focus:outline-none"
          />

          {helperText ? (
            <p className="text-[11px] text-text-muted">{helperText}</p>
          ) : null}
          {error ? <p className="text-xs font-medium text-error">{error}</p> : null}
        </div>
      </div>
    </div>
  );
}
