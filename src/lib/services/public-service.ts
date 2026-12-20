import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import rawMpk from "@/data/mpk.json";
import rawOsis from "@/data/osis.json";
import { isDatabaseConfigured } from "@/db";
import {
  DEFAULT_HERO_IMAGE_2026,
  DEFAULT_SITE_SETTINGS,
} from "@/lib/defaults/site-defaults";
import {
  type PublicPeriodSummary,
  type PublicSiteData,
  type PublicSiteSettings,
  fetchPeriodDetails,
  fetchSiteSettingsAndPeriods,
} from "@/lib/repositories/public-repository";

export const CACHE_TAGS = {
  settings: "site-settings",
  periods: "periods",
} as const;

export function resolveActivePeriod(
  periods: PublicPeriodSummary[],
  defaultPeriodId: string | null,
  requestedSlug?: string | null,
): { activePeriod: PublicPeriodSummary; isDefaultPeriod: boolean } | null {
  if (periods.length === 0) {
    return null;
  }

  const defaultPeriod =
    periods.find((p) => p.id === defaultPeriodId) ?? periods[0];

  const normalizedSlug = requestedSlug?.trim().toLowerCase();
  if (normalizedSlug) {
    const matched = periods.find(
      (p) => p.slug.toLowerCase() === normalizedSlug,
    );
    if (matched) {
      return {
        activePeriod: matched,
        isDefaultPeriod: matched.id === defaultPeriod.id,
      };
    }
  }

  return {
    activePeriod: defaultPeriod,
    isDefaultPeriod: true,
  };
}

export function buildFallbackSiteData(): PublicSiteData {
  const fallbackPeriod: PublicPeriodSummary = {
    id: "fallback-2026-2027",
    slug: "2026-2027",
    label: "2026/2027",
    cabinetName: "ZIEBAZOKA",
    heroImageUrl: DEFAULT_HERO_IMAGE_2026,
    vision: null,
    missions: [],
    sortOrder: 0,
  };

  const sekbids = rawOsis.sekbids.map((s) => ({
    id: `fallback-sekbid-${s.number}`,
    number: s.number,
    code: s.code,
    name: s.name,
    coordinatorName: s.coordinator?.name ?? null,
    coordinatorPhotoUrl:
      (s.coordinator && "photoUrl" in s.coordinator
        ? s.coordinator.photoUrl
        : null) ?? null,
    members: s.members.map((m, idx) => ({
      id: `fallback-sekbid-${s.number}-member-${idx}`,
      name: m.name,
      photoUrl: ("photoUrl" in m ? m.photoUrl : null) ?? null,
    })),
  }));

  const sekbidByNumber = new Map(sekbids.map((s) => [s.number, s]));

  const commissions = rawMpk.commissions.map((c) => ({
    id: c.id,
    code: c.code,
    name: c.name,
    overseesSummary: c.overseesSummary,
    overseesAdditional: c.overseesAdditional,
    overseesSekbids: c.overseesSekbidNumbers
      .map((num) => sekbidByNumber.get(num))
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .map((item) => ({
        id: item.id,
        number: item.number,
        code: item.code,
        name: item.name,
      })),
    coordinatorName: c.coordinator.name,
    coordinatorPhotoUrl:
      ("photoUrl" in c.coordinator ? c.coordinator.photoUrl : null) ?? null,
    members: c.members.map((m, idx) => ({
      id: `${c.id}-member-${idx}`,
      name: m.name,
      photoUrl: ("photoUrl" in m ? m.photoUrl : null) ?? null,
    })),
  }));

  const settings: PublicSiteSettings = {
    defaultPeriodId: fallbackPeriod.id,
    ...DEFAULT_SITE_SETTINGS,
  };

  return {
    settings,
    periods: [fallbackPeriod],
    activePeriod: fallbackPeriod,
    isDefaultPeriod: true,
    mpk: {
      bph: rawMpk.bph.map((o, idx) => ({
        id: `fallback-mpk-bph-${idx}`,
        role: o.role,
        name: o.name,
        photoUrl: o.photoUrl ?? null,
      })),
      commissions,
    },
    osis: {
      bph: rawOsis.bph.map((o, idx) => ({
        id: `fallback-osis-bph-${idx}`,
        role: o.role,
        name: o.name,
        photoUrl: o.photoUrl ?? null,
      })),
      sekbids,
    },
    programs: [],
    gallery: [],
  };
}

const getCachedSettingsAndPeriods = unstable_cache(
  async () => fetchSiteSettingsAndPeriods(),
  ["public-settings-and-periods"],
  {
    revalidate: 300,
    tags: [CACHE_TAGS.settings, CACHE_TAGS.periods],
  },
);

const getCachedPeriodDetails = unstable_cache(
  async (periodId: string) => fetchPeriodDetails(periodId),
  ["public-period-details"],
  {
    revalidate: 300,
    tags: [CACHE_TAGS.periods],
  },
);

export async function getPublicSiteData(
  requestedSlug?: string | null,
): Promise<PublicSiteData> {
  if (!isDatabaseConfigured()) {
    return buildFallbackSiteData();
  }

  try {
    const { settings, periods } = await getCachedSettingsAndPeriods();
    if (!settings || periods.length === 0) {
      return buildFallbackSiteData();
    }

    const resolved = resolveActivePeriod(
      periods,
      settings.defaultPeriodId,
      requestedSlug,
    );
    if (!resolved) {
      return buildFallbackSiteData();
    }

    const details = await getCachedPeriodDetails(resolved.activePeriod.id);

    return {
      settings,
      periods,
      activePeriod: resolved.activePeriod,
      isDefaultPeriod: resolved.isDefaultPeriod,
      ...details,
    };
  } catch {
    return buildFallbackSiteData();
  }
}

export function invalidatePublicCache(): void {
  revalidateTag(CACHE_TAGS.settings);
  revalidateTag(CACHE_TAGS.periods);
  revalidatePath("/", "layout");
}
