import { asc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import {
  galleryItems,
  leadershipOfficers,
  mpkCommissionMembers,
  mpkCommissions,
  mpkCommissionSekbids,
  osisSekbidMembers,
  osisSekbids,
  periods,
  programs,
  siteSettings,
} from "@/db/schema";
import type { SiteContact, SiteCopy, ThemeColors } from "@/lib/schemas/cms";

export interface PublicPeriodSummary {
  id: string;
  slug: string;
  label: string;
  cabinetName: string | null;
  heroImageUrl: string | null;
  vision: string | null;
  missions: string[];
  sortOrder: number;
}

export interface PublicOfficer {
  id: string;
  role: string;
  name: string;
  photoUrl: string | null;
}

export interface PublicMember {
  id: string;
  name: string;
  photoUrl: string | null;
}

export interface PublicSekbid {
  id: string;
  number: number;
  code: string;
  name: string;
  coordinatorName: string | null;
  coordinatorPhotoUrl: string | null;
  members: PublicMember[];
}

export interface PublicCommission {
  id: string;
  code: string;
  name: string;
  overseesSummary: string;
  overseesAdditional: string[];
  overseesSekbids: { id: string; number: number; code: string; name: string }[];
  coordinatorName: string;
  coordinatorPhotoUrl: string | null;
  members: PublicMember[];
}

export interface PublicProgram {
  id: string;
  title: string;
  organization: "OSIS" | "MPK" | "BERSAMA";
  unit: string;
  status: "Direncanakan" | "Berlangsung" | "Selesai";
  schedule: string | null;
  summary: string;
}

export interface PublicGalleryItem {
  id: string;
  title: string;
  category: string;
  date: string;
  imageUrl: string;
  alt: string;
  caption: string | null;
}

export interface PublicSiteSettings {
  defaultPeriodId: string | null;
  orgName: string;
  orgFullName: string;
  schoolName: string;
  schoolAlias: string;
  logoUrl: string;
  themeColors: ThemeColors;
  copy: SiteCopy;
  contact: SiteContact;
}

export interface PublicSiteData {
  settings: PublicSiteSettings;
  periods: PublicPeriodSummary[];
  activePeriod: PublicPeriodSummary;
  isDefaultPeriod: boolean;
  mpk: {
    bph: PublicOfficer[];
    commissions: PublicCommission[];
  };
  osis: {
    bph: PublicOfficer[];
    sekbids: PublicSekbid[];
  };
  programs: PublicProgram[];
  gallery: PublicGalleryItem[];
}

export async function fetchSiteSettingsAndPeriods(): Promise<{
  settings: PublicSiteSettings | null;
  periods: PublicPeriodSummary[];
}> {
  const db = getDb();
  const [settingsRows, periodRows] = await Promise.all([
    db.select().from(siteSettings).where(eq(siteSettings.id, 1)).limit(1),
    db
      .select()
      .from(periods)
      .orderBy(asc(periods.sortOrder), asc(periods.createdAt)),
  ]);

  const rawSettings = settingsRows[0];
  return {
    settings: rawSettings
      ? {
          defaultPeriodId: rawSettings.defaultPeriodId,
          orgName: rawSettings.orgName,
          orgFullName: rawSettings.orgFullName,
          schoolName: rawSettings.schoolName,
          schoolAlias: rawSettings.schoolAlias,
          logoUrl: rawSettings.logoUrl,
          themeColors: rawSettings.themeColors,
          copy: rawSettings.copy,
          contact: rawSettings.contact,
        }
      : null,
    periods: periodRows.map((row) => ({
      id: row.id,
      slug: row.slug,
      label: row.label,
      cabinetName: row.cabinetName,
      heroImageUrl: row.heroImageUrl,
      vision: row.vision,
      missions: row.missions ?? [],
      sortOrder: row.sortOrder,
    })),
  };
}

export async function fetchPeriodDetails(periodId: string): Promise<{
  mpk: { bph: PublicOfficer[]; commissions: PublicCommission[] };
  osis: { bph: PublicOfficer[]; sekbids: PublicSekbid[] };
  programs: PublicProgram[];
  gallery: PublicGalleryItem[];
}> {
  const db = getDb();

  const [officerRows, sekbidRows, commissionRows, programRows, galleryRows] =
    await Promise.all([
      db
        .select()
        .from(leadershipOfficers)
        .where(eq(leadershipOfficers.periodId, periodId))
        .orderBy(asc(leadershipOfficers.sortOrder)),
      db
        .select()
        .from(osisSekbids)
        .where(eq(osisSekbids.periodId, periodId))
        .orderBy(asc(osisSekbids.sortOrder), asc(osisSekbids.number)),
      db
        .select()
        .from(mpkCommissions)
        .where(eq(mpkCommissions.periodId, periodId))
        .orderBy(asc(mpkCommissions.sortOrder)),
      db
        .select()
        .from(programs)
        .where(eq(programs.periodId, periodId))
        .orderBy(asc(programs.sortOrder)),
      db
        .select()
        .from(galleryItems)
        .where(eq(galleryItems.periodId, periodId))
        .orderBy(asc(galleryItems.sortOrder)),
    ]);

  const sekbidIds = sekbidRows.map((s) => s.id);
  const commissionIds = commissionRows.map((c) => c.id);

  const [sekbidMemberRows, commissionMemberRows, commissionSekbidRows] =
    await Promise.all([
      sekbidIds.length > 0
        ? db
            .select()
            .from(osisSekbidMembers)
            .where(inArray(osisSekbidMembers.sekbidId, sekbidIds))
            .orderBy(asc(osisSekbidMembers.sortOrder))
        : Promise.resolve([]),
      commissionIds.length > 0
        ? db
            .select()
            .from(mpkCommissionMembers)
            .where(inArray(mpkCommissionMembers.commissionId, commissionIds))
            .orderBy(asc(mpkCommissionMembers.sortOrder))
        : Promise.resolve([]),
      commissionIds.length > 0
        ? db
            .select()
            .from(mpkCommissionSekbids)
            .where(inArray(mpkCommissionSekbids.commissionId, commissionIds))
        : Promise.resolve([]),
    ]);

  const sekbidMap = new Map(sekbidRows.map((s) => [s.id, s]));

  const membersBySekbid = new Map<string, PublicMember[]>();
  for (const row of sekbidMemberRows) {
    const list = membersBySekbid.get(row.sekbidId) ?? [];
    list.push({ id: row.id, name: row.name, photoUrl: row.photoUrl });
    membersBySekbid.set(row.sekbidId, list);
  }

  const membersByCommission = new Map<string, PublicMember[]>();
  for (const row of commissionMemberRows) {
    const list = membersByCommission.get(row.commissionId) ?? [];
    list.push({ id: row.id, name: row.name, photoUrl: row.photoUrl });
    membersByCommission.set(row.commissionId, list);
  }

  const sekbidsByCommission = new Map<
    string,
    { id: string; number: number; code: string; name: string }[]
  >();
  for (const link of commissionSekbidRows) {
    const target = sekbidMap.get(link.sekbidId);
    if (!target) continue;
    const list = sekbidsByCommission.get(link.commissionId) ?? [];
    list.push({
      id: target.id,
      number: target.number,
      code: target.code,
      name: target.name,
    });
    sekbidsByCommission.set(link.commissionId, list);
  }

  return {
    mpk: {
      bph: officerRows
        .filter((o) => o.body === "MPK")
        .map((o) => ({
          id: o.id,
          role: o.role,
          name: o.name,
          photoUrl: o.photoUrl,
        })),
      commissions: commissionRows.map((c) => ({
        id: c.id,
        code: c.code,
        name: c.name,
        overseesSummary: c.overseesSummary,
        overseesAdditional: c.overseesAdditional ?? [],
        overseesSekbids: (sekbidsByCommission.get(c.id) ?? []).sort(
          (a, b) => a.number - b.number,
        ),
        coordinatorName: c.coordinatorName,
        coordinatorPhotoUrl: c.coordinatorPhotoUrl,
        members: membersByCommission.get(c.id) ?? [],
      })),
    },
    osis: {
      bph: officerRows
        .filter((o) => o.body === "OSIS")
        .map((o) => ({
          id: o.id,
          role: o.role,
          name: o.name,
          photoUrl: o.photoUrl,
        })),
      sekbids: sekbidRows.map((s) => ({
        id: s.id,
        number: s.number,
        code: s.code,
        name: s.name,
        coordinatorName: s.coordinatorName,
        coordinatorPhotoUrl: s.coordinatorPhotoUrl,
        members: membersBySekbid.get(s.id) ?? [],
      })),
    },
    programs: programRows.map((p) => ({
      id: p.id,
      title: p.title,
      organization: p.organization,
      unit: p.unit,
      status: p.status,
      schedule: p.schedule,
      summary: p.summary,
    })),
    gallery: galleryRows.map((g) => ({
      id: g.id,
      title: g.title,
      category: g.category,
      date: g.date,
      imageUrl: g.imageUrl,
      alt: g.alt,
      caption: g.caption,
    })),
  };
}
