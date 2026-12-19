import type { z } from "zod";
import rawGallery from "@/data/gallery.json";
import rawMpk from "@/data/mpk.json";
import rawOrganization from "@/data/organization.json";
import rawOsis from "@/data/osis.json";
import rawPrograms from "@/data/programs.json";
import {
  type GalleryData,
  type MpkCommission,
  type MpkData,
  type OrganizationProfile,
  type OsisData,
  type OsisSekbid,
  type ProgramItem,
  type ProgramsData,
  gallerySchema,
  mpkSchema,
  organizationSchema,
  osisSchema,
  programsSchema,
} from "@/lib/schemas/organization";

export interface ServiceError {
  code: string;
  message: string;
}

export type ServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ServiceError };

export function parseWithSchema<T>(
  schema: z.ZodType<T, z.ZodTypeDef, unknown>,
  payload: unknown,
  errorCode: string,
  safeMessage: string,
): ServiceResult<T> {
  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: errorCode,
        message: safeMessage,
      },
    };
  }
  return { ok: true, data: parsed.data };
}

export function getOrganizationProfile(): ServiceResult<OrganizationProfile> {
  return parseWithSchema(
    organizationSchema,
    rawOrganization,
    "INVALID_ORGANIZATION_DATA",
    "Data profil organisasi tidak dapat dimuat saat ini.",
  );
}

export function getMpkData(): ServiceResult<MpkData> {
  return parseWithSchema(
    mpkSchema,
    rawMpk,
    "INVALID_MPK_DATA",
    "Data kepengurusan MPK tidak dapat dimuat saat ini.",
  );
}

export function getOsisData(): ServiceResult<OsisData> {
  return parseWithSchema(
    osisSchema,
    rawOsis,
    "INVALID_OSIS_DATA",
    "Data kepengurusan OSIS tidak dapat dimuat saat ini.",
  );
}

export function getProgramsData(): ServiceResult<ProgramsData> {
  return parseWithSchema(
    programsSchema,
    rawPrograms,
    "INVALID_PROGRAMS_DATA",
    "Data program kerja tidak dapat dimuat saat ini.",
  );
}

export function getGalleryData(): ServiceResult<GalleryData> {
  return parseWithSchema(
    gallerySchema,
    rawGallery,
    "INVALID_GALLERY_DATA",
    "Data galeri kegiatan tidak dapat dimuat saat ini.",
  );
}

export interface CommissionWithSekbids {
  commission: MpkCommission;
  sekbids: OsisSekbid[];
}

export function mapCommissionsWithSekbids(
  mpk: MpkData,
  osis: OsisData,
): CommissionWithSekbids[] {
  const sekbidByNumber = new Map<number, OsisSekbid>(
    osis.sekbids.map((sekbid) => [sekbid.number, sekbid]),
  );

  return mpk.commissions.map((commission) => ({
    commission,
    sekbids: commission.overseesSekbidNumbers
      .map((num) => sekbidByNumber.get(num))
      .filter((item): item is OsisSekbid => item !== undefined),
  }));
}

export function getMpkMemberStats(mpk: MpkData): {
  bphCount: number;
  commissionCount: number;
  commissionMemberCount: number;
  totalMembers: number;
} {
  const bphCount = mpk.bph.length;
  const commissionCount = mpk.commissions.length;
  const commissionMemberCount = mpk.commissions.reduce(
    (sum, commission) => sum + 1 + commission.members.length,
    0,
  );
  return {
    bphCount,
    commissionCount,
    commissionMemberCount,
    totalMembers: bphCount + commissionMemberCount,
  };
}

export function filterProgramsByOrganization(
  items: ProgramItem[],
  organization: "ALL" | ProgramItem["organization"],
): ProgramItem[] {
  if (organization === "ALL") {
    return items;
  }
  return items.filter((item) => item.organization === organization);
}
