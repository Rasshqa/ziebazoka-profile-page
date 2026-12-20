import { z } from "zod";

const httpsUrlSchema = z
  .string()
  .url("URL harus berupa alamat yang valid")
  .refine((value) => {
    try {
      const parsed = new URL(value);
      return parsed.protocol === "https:";
    } catch {
      return false;
    }
  }, "URL eksternal wajib menggunakan protokol https://");

const internalImagePathSchema = z
  .string()
  .min(1)
  .refine(
    (value) => value.startsWith("/") && !value.startsWith("//"),
    "Path gambar lokal wajib diawali satu garis miring (/)",
  );

export const socialLinkSchema = z.object({
  platform: z.string().min(1),
  handle: z.string().min(1),
  url: httpsUrlSchema,
});

export const organizationSchema = z.object({
  name: z.string().min(1),
  fullName: z.string().min(1),
  schoolName: z.string().min(1),
  schoolAlias: z.string().min(1),
  period: z.string().regex(/^\d{4}\/\d{4}$/, "Format periode harus YYYY/YYYY"),
  tagline: z.string().min(1),
  description: z.string().min(1),
  logoPath: internalImagePathSchema,
  vision: z.string().min(1).nullable(),
  missions: z.array(z.string().min(1)),
  socials: z.array(socialLinkSchema).min(1),
  contact: z.object({
    address: z.string().min(1),
    city: z.string().min(1),
    email: z.string().email().nullable(),
    operationalHours: z.string().min(1),
  }),
});

const imageUrlSchema = z.union([internalImagePathSchema, httpsUrlSchema]);

export const memberSchema = z.object({
  name: z.string().min(1),
  photoUrl: imageUrlSchema.optional(),
});

export const bphMemberSchema = z.object({
  role: z.string().min(1),
  name: z.string().min(1),
  photoUrl: imageUrlSchema.optional(),
});

export const mpkCommissionSchema = z.object({
  id: z.string().min(1),
  code: z.string().min(1),
  name: z.string().min(1),
  overseesSummary: z.string().min(1),
  overseesSekbidNumbers: z.array(z.number().int().min(1).max(10)),
  overseesAdditional: z.array(z.string().min(1)).default([]),
  coordinator: memberSchema,
  members: z.array(memberSchema),
});

export const mpkSchema = z.object({
  period: z.string().regex(/^\d{4}\/\d{4}$/),
  title: z.string().min(1),
  bph: z.array(bphMemberSchema),
  commissions: z.array(mpkCommissionSchema),
});

export const osisSekbidSchema = z.object({
  number: z.number().int().min(1).max(10),
  code: z.string().min(1),
  name: z.string().min(1),
  coordinator: memberSchema.nullable(),
  members: z.array(memberSchema),
});

export const osisSchema = z.object({
  period: z.string().regex(/^\d{4}\/\d{4}$/),
  title: z.string().min(1),
  bph: z.array(bphMemberSchema),
  sekbids: z.array(osisSekbidSchema),
});

export const programItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  organization: z.enum(["OSIS", "MPK", "BERSAMA"]),
  unit: z.string().min(1),
  status: z.enum(["Direncanakan", "Berlangsung", "Selesai"]),
  schedule: z.string().min(1).optional(),
  summary: z.string().min(1),
});

export const programsSchema = z.object({
  period: z.string().regex(/^\d{4}\/\d{4}$/),
  items: z.array(programItemSchema),
});

export const galleryItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  category: z.string().min(1),
  date: z.string().min(1),
  imageUrl: internalImagePathSchema,
  alt: z.string().min(1),
  caption: z.string().min(1).optional(),
});

export const gallerySchema = z.object({
  period: z.string().regex(/^\d{4}\/\d{4}$/),
  items: z.array(galleryItemSchema),
});

export type SocialLink = z.infer<typeof socialLinkSchema>;
export type OrganizationProfile = z.infer<typeof organizationSchema>;
export type Member = z.infer<typeof memberSchema>;
export type BphMember = z.infer<typeof bphMemberSchema>;
export type MpkCommission = z.infer<typeof mpkCommissionSchema>;
export type MpkData = z.infer<typeof mpkSchema>;
export type OsisSekbid = z.infer<typeof osisSekbidSchema>;
export type OsisData = z.infer<typeof osisSchema>;
export type ProgramItem = z.infer<typeof programItemSchema>;
export type ProgramsData = z.infer<typeof programsSchema>;
export type GalleryItem = z.infer<typeof galleryItemSchema>;
export type GalleryData = z.infer<typeof gallerySchema>;
