import { describe, expect, it } from "vitest";
import type { PublicPeriodSummary } from "@/lib/repositories/public-repository";
import {
  buildFallbackSiteData,
  resolveActivePeriod,
} from "@/lib/services/public-service";

const samplePeriods: PublicPeriodSummary[] = [
  {
    id: "p-2026",
    slug: "2026-2027",
    label: "2026/2027",
    cabinetName: "ZIEBAZOKA",
    heroImageUrl: "/images/hero-2026-2027.jpg",
    vision: null,
    missions: [],
    sortOrder: 0,
  },
  {
    id: "p-2027",
    slug: "2027-2028",
    label: "2027/2028",
    cabinetName: "ZIEBAZOKA II",
    heroImageUrl: null,
    vision: null,
    missions: [],
    sortOrder: 1,
  },
];

describe("public-service", () => {
  it("memilih periode sesuai query slug yang valid", () => {
    const result = resolveActivePeriod(samplePeriods, "p-2026", "2027-2028");
    expect(result?.activePeriod.id).toBe("p-2027");
    expect(result?.isDefaultPeriod).toBe(false);
  });

  it("fallback aman ke periode default saat slug tidak ditemukan", () => {
    const result = resolveActivePeriod(
      samplePeriods,
      "p-2027",
      "periode-ngawur-9999",
    );
    expect(result?.activePeriod.id).toBe("p-2027");
    expect(result?.isDefaultPeriod).toBe(true);
  });

  it("fallback ke data resmi ZIEBAZOKA 2026/2027 beserta hero image saat DB belum diset", () => {
    const data = buildFallbackSiteData();
    expect(data.activePeriod.slug).toBe("2026-2027");
    expect(data.activePeriod.heroImageUrl).toBe("/images/hero-2026-2027.jpg");
    expect(data.mpk.bph).toHaveLength(6);
    expect(data.mpk.commissions).toHaveLength(5);
    expect(data.osis.bph).toHaveLength(6);
    expect(data.osis.sekbids).toHaveLength(10);
  });
});
