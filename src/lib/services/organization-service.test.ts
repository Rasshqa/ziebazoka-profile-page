import { describe, expect, it } from "vitest";
import {
  organizationSchema,
  socialLinkSchema,
} from "@/lib/schemas/organization";
import {
  filterProgramsByOrganization,
  getGalleryData,
  getMpkData,
  getMpkMemberStats,
  getOrganizationProfile,
  getOsisData,
  getProgramsData,
  mapCommissionsWithSekbids,
  parseWithSchema,
} from "@/lib/services/organization-service";

describe("organization-service", () => {
  it("memuat dan memvalidasi profil resmi ZIEBAZOKA 2026/2027", () => {
    const result = getOrganizationProfile();
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.data.name).toBe("ZIEBAZOKA");
    expect(result.data.period).toBe("2026/2027");
    expect(result.data.socials[0]?.handle).toBe("@ziebazoka");
    expect(result.data.vision).toBeNull();
    expect(result.data.missions).toEqual([]);
  });

  it("memuat struktur MPK 2026/2027 lengkap (6 Pengurus Inti dan 5 Komisi A-E)", () => {
    const result = getMpkData();
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.data.bph).toHaveLength(6);
    expect(result.data.bph[0]?.name).toBe("Syafira Putri Oksamany");
    expect(result.data.bph[4]?.name).toBe("Sabrina Nathasya Ruswandi");
    expect(result.data.bph[5]?.name).toBe("Fania Ramdhan");
    expect(result.data.commissions).toHaveLength(5);

    const stats = getMpkMemberStats(result.data);
    expect(stats.bphCount).toBe(6);
    expect(stats.commissionCount).toBe(5);
    expect(stats.commissionMemberCount).toBe(16);
    expect(stats.totalMembers).toBe(22);
  });

  it("memuat Pengurus Inti dan 10 Seksi Bidang OSIS 2026/2027 secara lengkap", () => {
    const result = getOsisData();
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.data.bph).toHaveLength(6);
    expect(result.data.bph[0]?.name).toBe("Azzahra Fiqhia");
    expect(result.data.sekbids).toHaveLength(10);
    expect(result.data.sekbids[0]?.code).toBe("SEKBID 1");
    expect(result.data.sekbids[0]?.coordinator?.name).toBe("Widiyati");
    expect(result.data.sekbids[0]?.members).toHaveLength(5);
    expect(result.data.sekbids[9]?.code).toBe("SEKBID 10");
    expect(result.data.sekbids[9]?.coordinator?.name).toBe("Syifa Lestari");
    expect(result.data.sekbids[9]?.members).toHaveLength(3);
  });

  it("memetakan relasi Komisi MPK terhadap Seksi Bidang OSIS secara akurat", () => {
    const mpk = getMpkData();
    const osis = getOsisData();
    expect(mpk.ok && osis.ok).toBe(true);
    if (!mpk.ok || !osis.ok) return;

    const mapped = mapCommissionsWithSekbids(mpk.data, osis.data);
    const komisiA = mapped.find((entry) => entry.commission.id === "komisi-a");
    const komisiC = mapped.find((entry) => entry.commission.id === "komisi-c");
    const komisiE = mapped.find((entry) => entry.commission.id === "komisi-e");

    expect(komisiA?.sekbids.map((s) => s.number)).toEqual([1, 4, 7]);
    expect(komisiC?.sekbids.map((s) => s.number)).toEqual([6]);
    expect(komisiC?.commission.overseesAdditional).toEqual([
      "Sekretaris OSIS",
      "Bendahara OSIS",
    ]);
    expect(komisiE?.sekbids.map((s) => s.number)).toEqual([9, 10]);
  });

  it("memuat data program kerja dan galeri dalam kondisi empty state yang valid", () => {
    const programs = getProgramsData();
    const gallery = getGalleryData();

    expect(programs.ok).toBe(true);
    expect(gallery.ok).toBe(true);
    if (programs.ok) expect(programs.data.items).toEqual([]);
    if (gallery.ok) expect(gallery.data.items).toEqual([]);
  });

  it("menyaring daftar program kerja berdasarkan organisasi dengan benar", () => {
    const sample = [
      {
        id: "p1",
        title: "Sidang Pleno",
        organization: "MPK" as const,
        unit: "Pengurus Inti MPK",
        status: "Direncanakan" as const,
        summary: "Evaluasi triwulan",
      },
      {
        id: "p2",
        title: "Classmeeting",
        organization: "OSIS" as const,
        unit: "SEKBID 4",
        status: "Direncanakan" as const,
        summary: "Lomba antar kelas",
      },
    ];

    expect(filterProgramsByOrganization(sample, "ALL")).toHaveLength(2);
    expect(filterProgramsByOrganization(sample, "MPK")).toHaveLength(1);
    expect(filterProgramsByOrganization(sample, "OSIS")[0]?.id).toBe("p2");
  });

  it("menolak tautan eksternal berprotokol tidak aman (javascript: atau http://)", () => {
    const unsafeJs = socialLinkSchema.safeParse({
      platform: "Instagram",
      handle: "@ziebazoka",
      url: "javascript:alert(1)",
    });
    const insecureHttp = socialLinkSchema.safeParse({
      platform: "Instagram",
      handle: "@ziebazoka",
      url: "http://instagram.com/ziebazoka",
    });

    expect(unsafeJs.success).toBe(false);
    expect(insecureHttp.success).toBe(false);
  });

  it("mengembalikan error aman terstruktur saat data tidak valid", () => {
    const result = parseWithSchema(
      organizationSchema,
      { name: "" },
      "INVALID_ORGANIZATION_DATA",
      "Data profil organisasi tidak dapat dimuat saat ini.",
    );

    expect(result).toEqual({
      ok: false,
      error: {
        code: "INVALID_ORGANIZATION_DATA",
        message: "Data profil organisasi tidak dapat dimuat saat ini.",
      },
    });
  });
});
