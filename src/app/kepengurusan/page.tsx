import type { Metadata } from "next";
import { Suspense } from "react";
import { LeadershipTabs } from "@/components/sections/leadership-tabs";
import { SectionSkeleton } from "@/components/ui/state-views";
import { getPublicSiteData } from "@/lib/services/public-service";

export const metadata: Metadata = {
  title: "Kepengurusan",
  description:
    "Struktur kepengurusan resmi MPK dan OSIS SMK Negeri 1 Cianjur (ZIEBAZOKA).",
};

interface LeadershipPageProps {
  searchParams: Promise<{ periode?: string }>;
}

export default async function LeadershipPage({
  searchParams,
}: LeadershipPageProps) {
  const { periode } = await searchParams;
  const { settings, activePeriod, mpk, osis } =
    await getPublicSiteData(periode);
  const { copy } = settings;
  const instagramUrl = settings.contact.socials[0]?.url;

  return (
    <div>
      {/* Page Header */}
      <section className="border-b border-border bg-surface py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-accent">
            {copy.leadership.eyebrow} &middot; Periode {activePeriod.label}
          </p>
          <h1 className="text-3xl font-extrabold text-primary sm:text-4xl">
            {copy.leadership.titlePrefix}{" "}
            {activePeriod.cabinetName || settings.orgName} {activePeriod.label}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-text-muted">
            {copy.leadership.description}
          </p>
        </div>
      </section>

      {/* Tabs Content */}
      <section className="bg-background py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Suspense fallback={<SectionSkeleton cards={6} columns={3} />}>
            <LeadershipTabs
              periodLabel={activePeriod.label}
              mpkBph={mpk.bph}
              mpkCommissions={mpk.commissions}
              osisBph={osis.bph}
              osisSekbids={osis.sekbids}
              copy={copy.leadership}
              instagramUrl={instagramUrl}
            />
          </Suspense>
        </div>
      </section>
    </div>
  );
}
