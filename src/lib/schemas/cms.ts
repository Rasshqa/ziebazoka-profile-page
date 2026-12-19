import { z } from "zod";

export const hexColorSchema = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, "Warna wajib menggunakan format hex #RRGGBB");

export const safeImageUrlSchema = z
  .string()
  .min(1)
  .refine((value) => {
    if (value.startsWith("/") && !value.startsWith("//")) return true;
    try {
      const parsed = new URL(value);
      return (
        parsed.protocol === "https:" &&
        parsed.hostname.endsWith(".public.blob.vercel-storage.com")
      );
    } catch {
      return false;
    }
  }, "URL gambar wajib berupa path lokal (/) atau URL Vercel Blob https://");

export const safeExternalHttpsUrlSchema = z
  .string()
  .url("URL tidak valid")
  .refine((value) => {
    try {
      return new URL(value).protocol === "https:";
    } catch {
      return false;
    }
  }, "Tautan eksternal wajib menggunakan protokol https://");

export const themeColorsSchema = z.object({
  primary: hexColorSchema,
  primaryHover: hexColorSchema,
  accent: hexColorSchema,
  accentHover: hexColorSchema,
  background: hexColorSchema,
  surface: hexColorSchema,
  border: hexColorSchema,
  textPrimary: hexColorSchema,
  textMuted: hexColorSchema,
  textOnPrimary: hexColorSchema,
});

export const siteCopySchema = z.object({
  nav: z.object({
    home: z.string().min(1).max(40),
    about: z.string().min(1).max(40),
    leadership: z.string().min(1).max(40),
    programs: z.string().min(1).max(40),
    gallery: z.string().min(1).max(40),
    contact: z.string().min(1).max(40),
  }),
  hero: z.object({
    badgePrefix: z.string().min(1).max(80),
    tagline: z.string().min(1).max(200),
    description: z.string().min(1).max(600),
    primaryCtaLabel: z.string().min(1).max(60),
    secondaryCtaLabel: z.string().min(1).max(60),
    photoCaption: z.string().max(180),
  }),
  homeSections: z.object({
    showDualBody: z.boolean(),
    showCommissions: z.boolean(),
    showPrograms: z.boolean(),
    showGallery: z.boolean(),
    showContactBanner: z.boolean(),
    dualBodyEyebrow: z.string().min(1).max(80),
    dualBodyTitle: z.string().min(1).max(140),
    dualBodyDescription: z.string().min(1).max(400),
    mpkCardEyebrow: z.string().min(1).max(80),
    mpkCardTitle: z.string().min(1).max(120),
    mpkCardDescription: z.string().min(1).max(400),
    osisCardEyebrow: z.string().min(1).max(80),
    osisCardTitle: z.string().min(1).max(120),
    osisCardDescription: z.string().min(1).max(400),
    commissionsEyebrow: z.string().min(1).max(80),
    commissionsTitle: z.string().min(1).max(140),
    commissionsDescription: z.string().min(1).max(400),
    programsEyebrow: z.string().min(1).max(80),
    programsTitle: z.string().min(1).max(120),
    galleryEyebrow: z.string().min(1).max(80),
    galleryTitle: z.string().min(1).max(120),
    contactBannerEyebrow: z.string().min(1).max(80),
    contactBannerTitle: z.string().min(1).max(160),
    contactBannerDescription: z.string().min(1).max(320),
    contactBannerCtaLabel: z.string().min(1).max(60),
  }),
  about: z.object({
    eyebrow: z.string().min(1).max(80),
    titlePrefix: z.string().min(1).max(120),
    visionMissionEyebrow: z.string().min(1).max(80),
    visionMissionTitle: z.string().min(1).max(120),
    visionMissionDescription: z.string().min(1).max(350),
    visionMissionEmptyTitle: z.string().min(1).max(140),
    visionMissionEmptyDescription: z.string().min(1).max(350),
    rolesEyebrow: z.string().min(1).max(80),
    rolesTitle: z.string().min(1).max(140),
    rolesDescription: z.string().min(1).max(350),
    mpkRoleTitle: z.string().min(1).max(120),
    mpkRolePoints: z.array(z.string().min(1).max(300)).min(1),
    osisRoleTitle: z.string().min(1).max(120),
    osisRolePoints: z.array(z.string().min(1).max(300)).min(1),
    sekbidEyebrow: z.string().min(1).max(80),
    sekbidTitle: z.string().min(1).max(140),
    sekbidDescription: z.string().min(1).max(350),
  }),
  leadership: z.object({
    eyebrow: z.string().min(1).max(80),
    titlePrefix: z.string().min(1).max(120),
    description: z.string().min(1).max(350),
    bphMpkTitle: z.string().min(1).max(120),
    commissionsTitle: z.string().min(1).max(120),
    commissionsDescription: z.string().min(1).max(350),
    bphOsisTitle: z.string().min(1).max(120),
    bphOsisEmptyTitle: z.string().min(1).max(140),
    bphOsisEmptyDescription: z.string().min(1).max(350),
    sekbidTitle: z.string().min(1).max(120),
    sekbidDescription: z.string().min(1).max(350),
  }),
  programs: z.object({
    eyebrow: z.string().min(1).max(80),
    titlePrefix: z.string().min(1).max(120),
    description: z.string().min(1).max(350),
    emptyTitle: z.string().min(1).max(140),
    emptyDescription: z.string().min(1).max(350),
    sekbidRefEyebrow: z.string().min(1).max(80),
    sekbidRefTitle: z.string().min(1).max(140),
    sekbidRefDescription: z.string().min(1).max(350),
  }),
  gallery: z.object({
    eyebrow: z.string().min(1).max(80),
    title: z.string().min(1).max(120),
    description: z.string().min(1).max(350),
    emptyTitle: z.string().min(1).max(140),
    emptyDescription: z.string().min(1).max(350),
  }),
  contact: z.object({
    eyebrow: z.string().min(1).max(80),
    title: z.string().min(1).max(140),
    description: z.string().min(1).max(350),
    socialCardEyebrow: z.string().min(1).max(80),
    socialCardTitle: z.string().min(1).max(120),
    socialCardDescription: z.string().min(1).max(300),
    secretariatTitle: z.string().min(1).max(100),
    hoursTitle: z.string().min(1).max(100),
    hoursNote: z.string().min(1).max(240),
    mailTitle: z.string().min(1).max(100),
    mailFallbackNote: z.string().min(1).max(400),
  }),
  footer: z.object({
    copyrightText: z.string().min(1).max(200),
    creditText: z.string().min(1).max(200),
  }),
});

export const siteSocialSchema = z.object({
  platform: z.string().min(1).max(50),
  handle: z.string().min(1).max(80),
  url: safeExternalHttpsUrlSchema,
});

export const siteContactSchema = z.object({
  address: z.string().min(1).max(240),
  city: z.string().min(1).max(120),
  email: z.string().email().nullable(),
  operationalHours: z.string().min(1).max(160),
  socials: z.array(siteSocialSchema),
});

export const siteSettingsUpdateSchema = z.object({
  orgName: z.string().min(1).max(80),
  orgFullName: z.string().min(1).max(160),
  schoolName: z.string().min(1).max(160),
  schoolAlias: z.string().min(1).max(40),
  logoUrl: safeImageUrlSchema,
  themeColors: themeColorsSchema,
  copy: siteCopySchema,
  contact: siteContactSchema,
});

export const periodSlugSchema = z
  .string()
  .min(2)
  .max(40)
  .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung (-)");

export const periodCreateSchema = z.object({
  slug: periodSlugSchema,
  label: z.string().min(2).max(40),
  cabinetName: z.string().max(100).nullable().optional(),
  heroImageUrl: safeImageUrlSchema.nullable().optional(),
  cloneFromPeriodId: z.string().uuid().nullable().optional(),
  setAsDefault: z.boolean().optional(),
});

export const periodUpdateSchema = z.object({
  slug: periodSlugSchema.optional(),
  label: z.string().min(2).max(40).optional(),
  cabinetName: z.string().max(100).nullable().optional(),
  heroImageUrl: safeImageUrlSchema.nullable().optional(),
  vision: z.string().max(1000).nullable().optional(),
  missions: z.array(z.string().min(1).max(400)).optional(),
  sortOrder: z.number().int().min(0).max(999).optional(),
});

export const officerInputSchema = z.object({
  body: z.enum(["MPK", "OSIS"]),
  role: z.string().min(1).max(100),
  name: z.string().min(1).max(120),
  photoUrl: safeImageUrlSchema.nullable().optional(),
});

export const sekbidInputSchema = z.object({
  id: z.string().uuid().optional(),
  number: z.number().int().min(1).max(99),
  code: z.string().min(1).max(40),
  name: z.string().min(1).max(240),
  coordinatorName: z.string().max(120).nullable().optional(),
  coordinatorPhotoUrl: safeImageUrlSchema.nullable().optional(),
  members: z.array(
    z.object({
      name: z.string().min(1).max(120),
      photoUrl: safeImageUrlSchema.nullable().optional(),
    }),
  ),
});

export const commissionInputSchema = z.object({
  id: z.string().uuid().optional(),
  code: z.string().min(1).max(40),
  name: z.string().min(1).max(160),
  overseesSummary: z.string().min(1).max(240),
  overseesAdditional: z.array(z.string().min(1).max(100)),
  overseesSekbidNumbers: z.array(z.number().int().min(1).max(99)),
  coordinatorName: z.string().min(1).max(120),
  coordinatorPhotoUrl: safeImageUrlSchema.nullable().optional(),
  members: z.array(
    z.object({
      name: z.string().min(1).max(120),
      photoUrl: safeImageUrlSchema.nullable().optional(),
    }),
  ),
});

export const programInputSchema = z.object({
  title: z.string().min(1).max(160),
  organization: z.enum(["OSIS", "MPK", "BERSAMA"]),
  unit: z.string().min(1).max(100),
  status: z.enum(["Direncanakan", "Berlangsung", "Selesai"]),
  schedule: z.string().max(100).nullable().optional(),
  summary: z.string().min(1).max(500),
});

export const galleryInputSchema = z.object({
  title: z.string().min(1).max(160),
  category: z.string().min(1).max(80),
  date: z.string().min(1).max(60),
  imageUrl: safeImageUrlSchema,
  alt: z.string().min(1).max(240),
  caption: z.string().max(300).nullable().optional(),
});

export const periodContentUpdateSchema = z.discriminatedUnion("section", [
  z.object({
    section: z.literal("mpk"),
    bph: z.array(officerInputSchema.omit({ body: true })),
    commissions: z.array(commissionInputSchema),
  }),
  z.object({
    section: z.literal("osis"),
    bph: z.array(officerInputSchema.omit({ body: true })),
    sekbids: z.array(sekbidInputSchema),
  }),
  z.object({
    section: z.literal("programs"),
    items: z.array(programInputSchema),
  }),
  z.object({
    section: z.literal("gallery"),
    items: z.array(galleryInputSchema),
  }),
]);

export const loginInputSchema = z.object({
  email: z.string().email("Format email tidak valid").max(160),
  password: z.string().min(1, "Password wajib diisi").max(128),
});

export const adminUserCreateSchema = z.object({
  email: z.string().email("Format email tidak valid").max(160),
  name: z.string().min(2).max(120),
  password: z.string().min(8, "Password minimal 8 karakter").max(128),
  role: z.enum(["SUPER_ADMIN", "EDITOR"]),
});

export const adminUserUpdateSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  role: z.enum(["SUPER_ADMIN", "EDITOR"]).optional(),
  isActive: z.boolean().optional(),
  password: z.string().min(8).max(128).optional(),
});

export type ThemeColors = z.infer<typeof themeColorsSchema>;
export type SiteCopy = z.infer<typeof siteCopySchema>;
export type SiteContact = z.infer<typeof siteContactSchema>;
export type SiteSettingsInput = z.infer<typeof siteSettingsUpdateSchema>;
export type PeriodCreateInput = z.infer<typeof periodCreateSchema>;
export type PeriodUpdateInput = z.infer<typeof periodUpdateSchema>;
export type PeriodContentUpdateInput = z.infer<typeof periodContentUpdateSchema>;
export type AdminUserCreateInput = z.infer<typeof adminUserCreateSchema>;
export type AdminUserUpdateInput = z.infer<typeof adminUserUpdateSchema>;
