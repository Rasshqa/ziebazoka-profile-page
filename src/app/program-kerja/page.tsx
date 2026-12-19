import { ArrowRight, CalendarDays } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState, SectionHeader } from "@/components/ui/state-views";
import { getPublicSiteData } from "@/lib/services/public-service";

export const metadata: Metadata = {
  title: "Program Kerja",
  description:
    "Daftar program kerja resmi OSIS dan MPK SMK Negeri 1 Cianjur (ZIEBAZOKA).",
};

interface ProgramsPageProps {
  searchParams: Promise<{ periode?: string }>;
}

export default async function ProgramsPage({
  searchParams,
}: ProgramsPageProps) {
  const { periode } = await searchParams;
  const { settings, activePeriod, isDefaultPeriod, programs, osis } =
    await getPublicSiteData(periode);
  const { copy } = settings;
  const instagramUrl = settings.contact.socials[0]?.url;

  const withPeriod = (href: string) => {
    if (isDefaultPeriod) return href;
    const separator = href.includes("?") ? "&" : "?";
    return `${href}${separator}periode=${encodeURIComponent(activePeriod.slug)}`;
  };

  return (
    <div>
      {/* Page Header */}
      <section className="border-b border-border bg-surface py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-accent">
            {copy.programs.eyebrow} &middot; Periode {activePeriod.label}
          </p>
          <h1 className="text-3xl font-extrabold text-primary sm:text-4xl">
            {copy.programs.titlePrefix}{" "}
            {activePeriod.cabinetName || settings.orgName} {activePeriod.label}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-text-muted">
            {copy.programs.description}
          </p>
        </div>
      </section>

      {/* Daftar Program Kerja */}
      <section className="border-b border-border bg-background py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {programs.length === 0 ? (
            <EmptyState
              icon={<CalendarDays className="h-5 w-5" aria-hidden="true" />}
              title={copy.programs.emptyTitle}
              description={copy.programs.emptyDescription}
              actionLabel={
                instagramUrl
                  ? `Ikuti Pengumuman di ${settings.contact.socials[0]?.handle}`
                  : "Lihat Kepengurusan"
              }
              actionHref={instagramUrl ?? withPeriod("/kepengurusan")}
              external={Boolean(instagramUrl)}
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {programs.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-xl border border-border bg-background p-6 transition-shadow hover:shadow-sm"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="rounded-full bg-primary px-2.5 py-0.5 font-semibold text-text-on-primary">
                        {item.organization}
                      </span>
                      <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 font-medium text-text-muted">
                        {item.status}
                      </span>
                    </div>
                    <h2 className="mt-4 text-lg font-extrabold text-primary">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-xs font-semibold text-accent">
                      {item.unit}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-text-muted">
                      {item.summary}
                    </p>
                  </div>
                  {item.schedule ? (
                    <p className="mt-5 border-t border-border pt-3 text-xs font-medium text-text-muted">
                      Jadwal:{" "}
                      <span className="text-primary">{item.schedule}</span>
                    </p>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Referensi Seksi Bidang Pelaksana */}
      {osis.sekbids.length > 0 ? (
        <section className="bg-surface py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeader
              eyebrow={copy.programs.sekbidRefEyebrow}
              title={`${osis.sekbids.length} ${copy.programs.sekbidRefTitle}`}
              description={copy.programs.sekbidRefDescription}
              action={
                <Link
                  href={withPeriod("/kepengurusan?tab=osis")}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:text-accent-hover"
                >
                  Lihat Struktur Lengkap
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              }
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {osis.sekbids.map((sekbid) => (
                <article
                  key={sekbid.id}
                  className="rounded-xl border border-border bg-background p-5"
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-accent">
                    {sekbid.code}
                  </p>
                  <h3 className="mt-1.5 text-sm font-bold leading-snug text-primary">
                    {sekbid.name}
                  </h3>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
