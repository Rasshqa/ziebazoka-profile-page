import { describe, expect, it } from "vitest";
import {
  DEFAULT_SITE_SETTINGS,
  DEFAULT_THEME_COLORS,
} from "@/lib/defaults/site-defaults";
import {
  hexColorSchema,
  periodCreateSchema,
  safeImageUrlSchema,
  siteSettingsUpdateSchema,
} from "@/lib/schemas/cms";

describe("cms schemas", () => {
  it("memvalidasi DEFAULT_SITE_SETTINGS dan DEFAULT_THEME_COLORS tanpa error", () => {
    const parsed = siteSettingsUpdateSchema.safeParse(DEFAULT_SITE_SETTINGS);
    expect(parsed.success).toBe(true);
    expect(DEFAULT_THEME_COLORS.primary).toBe("#0b132b");
  });

  it("menolak CSS injection pada hexColorSchema", () => {
    expect(hexColorSchema.safeParse("#0b132b").success).toBe(true);
    expect(
      hexColorSchema.safeParse("#0b132b; background:url(javascript:alert(1))")
        .success,
    ).toBe(false);
    expect(hexColorSchema.safeParse("red").success).toBe(false);
  });

  it("hanya menerima path gambar lokal atau URL Vercel Blob https", () => {
    expect(safeImageUrlSchema.safeParse("/images/hero-2026-2027.jpg").success).toBe(
      true,
    );
    expect(
      safeImageUrlSchema.safeParse(
        "https://abc123.public.blob.vercel-storage.com/hero.jpg",
      ).success,
    ).toBe(true);
    expect(safeImageUrlSchema.safeParse("//evil.com/a.png").success).toBe(false);
    expect(
      safeImageUrlSchema.safeParse("https://evil.example.com/x.png").success,
    ).toBe(false);
  });

  it("menolak protokol berbahaya pada URL media sosial", () => {
    const invalid = {
      ...DEFAULT_SITE_SETTINGS,
      contact: {
        ...DEFAULT_SITE_SETTINGS.contact,
        socials: [
          {
            platform: "Instagram",
            handle: "@ziebazoka",
            url: "javascript:alert(1)",
          },
        ],
      },
    };
    expect(siteSettingsUpdateSchema.safeParse(invalid).success).toBe(false);
  });

  it("memvalidasi format slug periode dengan ketat", () => {
    expect(
      periodCreateSchema.safeParse({ slug: "2027-2028", label: "2027/2028" })
        .success,
    ).toBe(true);
    expect(
      periodCreateSchema.safeParse({ slug: "2027/2028", label: "2027/2028" })
        .success,
    ).toBe(false);
  });
});
