import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import rawMpk from "@/data/mpk.json";
import rawOsis from "@/data/osis.json";
import { getDb } from "@/db";
import {
  adminUsers,
  leadershipOfficers,
  mpkCommissionMembers,
  mpkCommissions,
  mpkCommissionSekbids,
  osisSekbidMembers,
  osisSekbids,
  periods,
  siteSettings,
} from "@/db/schema";
import {
  DEFAULT_HERO_IMAGE_2026,
  DEFAULT_SITE_SETTINGS,
} from "@/lib/defaults/site-defaults";

async function seed() {
  const db = getDb();

  // 1. Seed periode 2026/2027 (idempoten berdasarkan slug)
  const existingPeriods = await db
    .select()
    .from(periods)
    .where(eq(periods.slug, "2026-2027"));

  let periodId = existingPeriods[0]?.id;

  if (!periodId) {
    const [created] = await db
      .insert(periods)
      .values({
        slug: "2026-2027",
        label: "2026/2027",
        cabinetName: "ZIEBAZOKA",
        heroImageUrl: DEFAULT_HERO_IMAGE_2026,
        vision: null,
        missions: [],
        sortOrder: 0,
      })
      .returning({ id: periods.id });
    periodId = created.id;

    // Seed Pengurus Inti MPK 2026/2027
    if (rawMpk.bph.length > 0) {
      await db.insert(leadershipOfficers).values(
        rawMpk.bph.map((officer, index) => ({
          periodId: periodId as string,
          body: "MPK" as const,
          role: officer.role,
          name: officer.name,
          photoUrl: officer.photoUrl ?? null,
          sortOrder: index,
        })),
      );
    }

    // Seed Pengurus Inti OSIS 2026/2027
    if (rawOsis.bph.length > 0) {
      await db.insert(leadershipOfficers).values(
        rawOsis.bph.map((officer, index) => ({
          periodId: periodId as string,
          body: "OSIS" as const,
          role: officer.role,
          name: officer.name,
          photoUrl: officer.photoUrl ?? null,
          sortOrder: index,
        })),
      );
    }

    // Seed 10 Seksi Bidang OSIS 2026/2027 + Koordinator + Anggota
    const insertedSekbids = await db
      .insert(osisSekbids)
      .values(
        rawOsis.sekbids.map((sekbid, index) => ({
          periodId: periodId as string,
          number: sekbid.number,
          code: sekbid.code,
          name: sekbid.name,
          coordinatorName: sekbid.coordinator?.name ?? null,
          coordinatorPhotoUrl:
            sekbid.coordinator && "photoUrl" in sekbid.coordinator
              ? sekbid.coordinator.photoUrl
              : null,
          sortOrder: index,
        })),
      )
      .returning({ id: osisSekbids.id, number: osisSekbids.number });

    const sekbidIdByNumber = new Map<number, string>(
      insertedSekbids.map((row) => [row.number, row.id]),
    );

    for (const sekbid of rawOsis.sekbids) {
      const sekbidId = sekbidIdByNumber.get(sekbid.number);
      if (sekbidId && sekbid.members.length > 0) {
        await db.insert(osisSekbidMembers).values(
          sekbid.members.map((member, memberIndex) => ({
            sekbidId,
            name: member.name,
            photoUrl: "photoUrl" in member ? member.photoUrl : null,
            sortOrder: memberIndex,
          })),
        );
      }
    }

    // Seed 5 Komisi MPK + relasi M:N Sekbid + Anggota
    for (let i = 0; i < rawMpk.commissions.length; i += 1) {
      const commission = rawMpk.commissions[i];
      const [createdCommission] = await db
        .insert(mpkCommissions)
        .values({
          periodId,
          code: commission.code,
          name: commission.name,
          overseesSummary: commission.overseesSummary,
          overseesAdditional: commission.overseesAdditional,
          coordinatorName: commission.coordinator.name,
          coordinatorPhotoUrl:
            "photoUrl" in commission.coordinator
              ? commission.coordinator.photoUrl
              : null,
          sortOrder: i,
        })
        .returning({ id: mpkCommissions.id });

      const sekbidLinks = commission.overseesSekbidNumbers
        .map((num) => sekbidIdByNumber.get(num))
        .filter((id): id is string => Boolean(id))
        .map((sekbidId) => ({
          commissionId: createdCommission.id,
          sekbidId,
        }));

      if (sekbidLinks.length > 0) {
        await db.insert(mpkCommissionSekbids).values(sekbidLinks);
      }

      if (commission.members.length > 0) {
        await db.insert(mpkCommissionMembers).values(
          commission.members.map((member, memberIndex) => ({
            commissionId: createdCommission.id,
            name: member.name,
            photoUrl: "photoUrl" in member ? member.photoUrl : null,
            sortOrder: memberIndex,
          })),
        );
      }
    }
  }

  // 2. Seed pengaturan situs global (single row id = 1)
  const existingSettings = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.id, 1));

  if (existingSettings.length === 0) {
    await db.insert(siteSettings).values({
      id: 1,
      defaultPeriodId: periodId,
      orgName: DEFAULT_SITE_SETTINGS.orgName,
      orgFullName: DEFAULT_SITE_SETTINGS.orgFullName,
      schoolName: DEFAULT_SITE_SETTINGS.schoolName,
      schoolAlias: DEFAULT_SITE_SETTINGS.schoolAlias,
      logoUrl: DEFAULT_SITE_SETTINGS.logoUrl,
      themeColors: DEFAULT_SITE_SETTINGS.themeColors,
      copy: DEFAULT_SITE_SETTINGS.copy,
      contact: DEFAULT_SITE_SETTINGS.contact,
    });
  }

  // 3. Seed akun Super Admin awal dari environment variables
  const seedEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const seedPassword = process.env.SEED_ADMIN_PASSWORD;
  const seedName = process.env.SEED_ADMIN_NAME?.trim() || "Super Admin ZIEBAZOKA";

  if (seedEmail && seedPassword && seedPassword.length >= 8) {
    const existingAdmin = await db
      .select({ id: adminUsers.id })
      .from(adminUsers)
      .where(eq(adminUsers.email, seedEmail));

    if (existingAdmin.length === 0) {
      const passwordHash = await bcrypt.hash(seedPassword, 12);
      await db.insert(adminUsers).values({
        email: seedEmail,
        name: seedName,
        passwordHash,
        role: "SUPER_ADMIN",
        isActive: true,
      });
    }
  }

  process.stdout.write("Seed ZIEBAZOKA 2026/2027 selesai.\n");
}

seed().catch((err) => {
  process.stderr.write(`Seed gagal: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
});
