import { and, asc, count, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import {
  adminUsers,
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
import { DEFAULT_SITE_SETTINGS } from "@/lib/defaults/site-defaults";
import { fetchPeriodDetails } from "@/lib/repositories/public-repository";
import type {
  PeriodContentUpdateInput,
  PeriodCreateInput,
  PeriodUpdateInput,
  SiteSettingsInput,
} from "@/lib/schemas/cms";

export async function getAdminSettings() {
  const db = getDb();
  const rows = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.id, 1))
    .limit(1);

  if (rows[0]) {
    return rows[0];
  }

  const [created] = await db
    .insert(siteSettings)
    .values({
      id: 1,
      defaultPeriodId: null,
      ...DEFAULT_SITE_SETTINGS,
    })
    .returning();

  return created;
}

export async function updateAdminSettings(input: SiteSettingsInput) {
  const db = getDb();
  const existing = await getAdminSettings();
  const [updated] = await db
    .update(siteSettings)
    .set({
      orgName: input.orgName,
      orgFullName: input.orgFullName,
      schoolName: input.schoolName,
      schoolAlias: input.schoolAlias,
      logoUrl: input.logoUrl,
      themeColors: input.themeColors,
      copy: input.copy,
      contact: input.contact,
      updatedAt: new Date(),
    })
    .where(eq(siteSettings.id, existing.id))
    .returning();

  return updated;
}

export async function listPeriodsPaginated(limit: number, offset: number) {
  const db = getDb();
  const [items, totalRows, settings] = await Promise.all([
    db
      .select()
      .from(periods)
      .orderBy(asc(periods.sortOrder), asc(periods.createdAt))
      .limit(limit)
      .offset(offset),
    db.select({ total: count() }).from(periods),
    getAdminSettings(),
  ]);

  return {
    items,
    total: Number(totalRows[0]?.total ?? 0),
    defaultPeriodId: settings.defaultPeriodId,
  };
}

export async function getPeriodByIdWithDetails(periodId: string) {
  const db = getDb();
  const rows = await db
    .select()
    .from(periods)
    .where(eq(periods.id, periodId))
    .limit(1);

  const period = rows[0];
  if (!period) return null;

  const details = await fetchPeriodDetails(period.id);
  const settings = await getAdminSettings();

  return {
    period,
    isDefault: settings.defaultPeriodId === period.id,
    ...details,
  };
}

export async function createPeriodWithOptionalClone(input: PeriodCreateInput) {
  const db = getDb();

  const existingSlug = await db
    .select({ id: periods.id })
    .from(periods)
    .where(eq(periods.slug, input.slug))
    .limit(1);

  if (existingSlug.length > 0) {
    return {
      ok: false as const,
      code: "SLUG_EXISTS",
      message: `Slug periode "${input.slug}" sudah digunakan.`,
    };
  }

  const totalRows = await db.select({ total: count() }).from(periods);
  const nextOrder = Number(totalRows[0]?.total ?? 0);

  const [created] = await db
    .insert(periods)
    .values({
      slug: input.slug,
      label: input.label,
      cabinetName: input.cabinetName ?? null,
      heroImageUrl: input.heroImageUrl ?? null,
      vision: null,
      missions: [],
      sortOrder: nextOrder,
    })
    .returning();

  // Salin kerangka struktur (10 Sekbid & Komisi MPK beserta relasinya, tanpa nama anggota lama)
  if (input.cloneFromPeriodId) {
    const [sourceSekbids, sourceCommissions] = await Promise.all([
      db
        .select()
        .from(osisSekbids)
        .where(eq(osisSekbids.periodId, input.cloneFromPeriodId))
        .orderBy(asc(osisSekbids.sortOrder), asc(osisSekbids.number)),
      db
        .select()
        .from(mpkCommissions)
        .where(eq(mpkCommissions.periodId, input.cloneFromPeriodId))
        .orderBy(asc(mpkCommissions.sortOrder)),
    ]);

    const oldToNewSekbidId = new Map<string, string>();

    if (sourceSekbids.length > 0) {
      const clonedSekbids = await db
        .insert(osisSekbids)
        .values(
          sourceSekbids.map((s) => ({
            periodId: created.id,
            number: s.number,
            code: s.code,
            name: s.name,
            coordinatorName: null,
            coordinatorPhotoUrl: null,
            sortOrder: s.sortOrder,
          })),
        )
        .returning({ id: osisSekbids.id, number: osisSekbids.number });

      for (const oldSekbid of sourceSekbids) {
        const matched = clonedSekbids.find((n) => n.number === oldSekbid.number);
        if (matched) {
          oldToNewSekbidId.set(oldSekbid.id, matched.id);
        }
      }
    }

    if (sourceCommissions.length > 0) {
      const sourceCommissionIds = sourceCommissions.map((c) => c.id);
      const sourceLinks = await db
        .select()
        .from(mpkCommissionSekbids)
        .where(inArray(mpkCommissionSekbids.commissionId, sourceCommissionIds));

      for (const oldCommission of sourceCommissions) {
        const [newCommission] = await db
          .insert(mpkCommissions)
          .values({
            periodId: created.id,
            code: oldCommission.code,
            name: oldCommission.name,
            overseesSummary: oldCommission.overseesSummary,
            overseesAdditional: oldCommission.overseesAdditional ?? [],
            coordinatorName: "-",
            coordinatorPhotoUrl: null,
            sortOrder: oldCommission.sortOrder,
          })
          .returning({ id: mpkCommissions.id });

        const newLinks = sourceLinks
          .filter((l) => l.commissionId === oldCommission.id)
          .map((l) => oldToNewSekbidId.get(l.sekbidId))
          .filter((id): id is string => Boolean(id))
          .map((sekbidId) => ({
            commissionId: newCommission.id,
            sekbidId,
          }));

        if (newLinks.length > 0) {
          await db.insert(mpkCommissionSekbids).values(newLinks);
        }
      }
    }
  }

  if (input.setAsDefault) {
    await setDefaultPeriod(created.id);
  }

  return { ok: true as const, data: created };
}

export async function updatePeriodMeta(
  periodId: string,
  input: PeriodUpdateInput,
) {
  const db = getDb();
  const [updated] = await db
    .update(periods)
    .set({
      ...(input.slug !== undefined ? { slug: input.slug } : {}),
      ...(input.label !== undefined ? { label: input.label } : {}),
      ...(input.cabinetName !== undefined
        ? { cabinetName: input.cabinetName }
        : {}),
      ...(input.heroImageUrl !== undefined
        ? { heroImageUrl: input.heroImageUrl }
        : {}),
      ...(input.vision !== undefined ? { vision: input.vision } : {}),
      ...(input.missions !== undefined ? { missions: input.missions } : {}),
      ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
      updatedAt: new Date(),
    })
    .where(eq(periods.id, periodId))
    .returning();

  return updated ?? null;
}

export async function setDefaultPeriod(periodId: string) {
  const db = getDb();
  const exists = await db
    .select({ id: periods.id })
    .from(periods)
    .where(eq(periods.id, periodId))
    .limit(1);

  if (exists.length === 0) return null;

  const settings = await getAdminSettings();
  const [updated] = await db
    .update(siteSettings)
    .set({ defaultPeriodId: periodId, updatedAt: new Date() })
    .where(eq(siteSettings.id, settings.id))
    .returning();

  return updated;
}

export async function deletePeriodById(periodId: string) {
  const db = getDb();
  const [deleted] = await db
    .delete(periods)
    .where(eq(periods.id, periodId))
    .returning({ id: periods.id });
  return deleted ?? null;
}

export async function replacePeriodSectionContent(
  periodId: string,
  input: PeriodContentUpdateInput,
) {
  const db = getDb();

  if (input.section === "mpk") {
    await db
      .delete(leadershipOfficers)
      .where(
        and(
          eq(leadershipOfficers.periodId, periodId),
          eq(leadershipOfficers.body, "MPK"),
        ),
      );

    if (input.bph.length > 0) {
      await db.insert(leadershipOfficers).values(
        input.bph.map((o, idx) => ({
          periodId,
          body: "MPK" as const,
          role: o.role,
          name: o.name,
          photoUrl: o.photoUrl ?? null,
          sortOrder: idx,
        })),
      );
    }

    await db
      .delete(mpkCommissions)
      .where(eq(mpkCommissions.periodId, periodId));

    const existingSekbids = await db
      .select({ id: osisSekbids.id, number: osisSekbids.number })
      .from(osisSekbids)
      .where(eq(osisSekbids.periodId, periodId));
    const sekbidIdByNumber = new Map(
      existingSekbids.map((s) => [s.number, s.id]),
    );

    for (let i = 0; i < input.commissions.length; i += 1) {
      const c = input.commissions[i];
      const [created] = await db
        .insert(mpkCommissions)
        .values({
          periodId,
          code: c.code,
          name: c.name,
          overseesSummary: c.overseesSummary,
          overseesAdditional: c.overseesAdditional,
          coordinatorName: c.coordinatorName,
          coordinatorPhotoUrl: c.coordinatorPhotoUrl ?? null,
          sortOrder: i,
        })
        .returning({ id: mpkCommissions.id });

      const links = c.overseesSekbidNumbers
        .map((num) => sekbidIdByNumber.get(num))
        .filter((id): id is string => Boolean(id))
        .map((sekbidId) => ({ commissionId: created.id, sekbidId }));

      if (links.length > 0) {
        await db.insert(mpkCommissionSekbids).values(links);
      }

      if (c.members.length > 0) {
        await db.insert(mpkCommissionMembers).values(
          c.members.map((m, mIdx) => ({
            commissionId: created.id,
            name: m.name,
            photoUrl: m.photoUrl ?? null,
            sortOrder: mIdx,
          })),
        );
      }
    }
    return;
  }

  if (input.section === "osis") {
    await db
      .delete(leadershipOfficers)
      .where(
        and(
          eq(leadershipOfficers.periodId, periodId),
          eq(leadershipOfficers.body, "OSIS"),
        ),
      );

    if (input.bph.length > 0) {
      await db.insert(leadershipOfficers).values(
        input.bph.map((o, idx) => ({
          periodId,
          body: "OSIS" as const,
          role: o.role,
          name: o.name,
          photoUrl: o.photoUrl ?? null,
          sortOrder: idx,
        })),
      );
    }

    // Simpan relasi Komisi -> nomor sekbid sebelum mengganti daftar sekbid
    const currentSekbids = await db
      .select({ id: osisSekbids.id, number: osisSekbids.number })
      .from(osisSekbids)
      .where(eq(osisSekbids.periodId, periodId));
    const currentNumberBySekbidId = new Map(
      currentSekbids.map((s) => [s.id, s.number]),
    );

    const periodCommissions = await db
      .select({ id: mpkCommissions.id })
      .from(mpkCommissions)
      .where(eq(mpkCommissions.periodId, periodId));
    const commissionIds = periodCommissions.map((c) => c.id);

    const existingLinks =
      commissionIds.length > 0
        ? await db
            .select()
            .from(mpkCommissionSekbids)
            .where(inArray(mpkCommissionSekbids.commissionId, commissionIds))
        : [];

    const preservedLinksByNumber = existingLinks
      .map((l) => ({
        commissionId: l.commissionId,
        sekbidNumber: currentNumberBySekbidId.get(l.sekbidId),
      }))
      .filter(
        (x): x is { commissionId: string; sekbidNumber: number } =>
          x.sekbidNumber !== undefined,
      );

    await db.delete(osisSekbids).where(eq(osisSekbids.periodId, periodId));

    const newSekbidIdByNumber = new Map<number, string>();
    for (let i = 0; i < input.sekbids.length; i += 1) {
      const s = input.sekbids[i];
      const [created] = await db
        .insert(osisSekbids)
        .values({
          periodId,
          number: s.number,
          code: s.code,
          name: s.name,
          coordinatorName: s.coordinatorName ?? null,
          coordinatorPhotoUrl: s.coordinatorPhotoUrl ?? null,
          sortOrder: i,
        })
        .returning({ id: osisSekbids.id, number: osisSekbids.number });

      newSekbidIdByNumber.set(created.number, created.id);

      if (s.members.length > 0) {
        await db.insert(osisSekbidMembers).values(
          s.members.map((m, mIdx) => ({
            sekbidId: created.id,
            name: m.name,
            photoUrl: m.photoUrl ?? null,
            sortOrder: mIdx,
          })),
        );
      }
    }

    const restoredLinks = preservedLinksByNumber
      .map((item) => {
        const sekbidId = newSekbidIdByNumber.get(item.sekbidNumber);
        return sekbidId
          ? { commissionId: item.commissionId, sekbidId }
          : null;
      })
      .filter(
        (x): x is { commissionId: string; sekbidId: string } => x !== null,
      );

    if (restoredLinks.length > 0) {
      await db.insert(mpkCommissionSekbids).values(restoredLinks);
    }
    return;
  }

  if (input.section === "programs") {
    await db.delete(programs).where(eq(programs.periodId, periodId));
    if (input.items.length > 0) {
      await db.insert(programs).values(
        input.items.map((item, idx) => ({
          periodId,
          title: item.title,
          organization: item.organization,
          unit: item.unit,
          status: item.status,
          schedule: item.schedule ?? null,
          summary: item.summary,
          sortOrder: idx,
        })),
      );
    }
    return;
  }

  if (input.section === "gallery") {
    await db.delete(galleryItems).where(eq(galleryItems.periodId, periodId));
    if (input.items.length > 0) {
      await db.insert(galleryItems).values(
        input.items.map((item, idx) => ({
          periodId,
          title: item.title,
          category: item.category,
          date: item.date,
          imageUrl: item.imageUrl,
          alt: item.alt,
          caption: item.caption ?? null,
          sortOrder: idx,
        })),
      );
    }
  }
}

export async function listAdminUsersPaginated(limit: number, offset: number) {
  const db = getDb();
  const [items, totalRows] = await Promise.all([
    db
      .select({
        id: adminUsers.id,
        email: adminUsers.email,
        name: adminUsers.name,
        role: adminUsers.role,
        isActive: adminUsers.isActive,
        createdAt: adminUsers.createdAt,
      })
      .from(adminUsers)
      .orderBy(asc(adminUsers.createdAt))
      .limit(limit)
      .offset(offset),
    db.select({ total: count() }).from(adminUsers),
  ]);

  return {
    items,
    total: Number(totalRows[0]?.total ?? 0),
  };
}

export async function countActiveSuperAdmins(): Promise<number> {
  const db = getDb();
  const rows = await db
    .select({ total: count() })
    .from(adminUsers)
    .where(
      and(eq(adminUsers.role, "SUPER_ADMIN"), eq(adminUsers.isActive, true)),
    );
  return Number(rows[0]?.total ?? 0);
}
