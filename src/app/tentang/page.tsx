import { ArrowRight, Compass, Target } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EmptyState, SectionHeader } from "@/components/ui/state-views";
import { FIXED_LOGOS } from "@/lib/defaults/site-defaults";
import { getPublicSiteData } from "@/lib/services/public-service";

export const metadata: Metadata = {
  title: "Profil & Visi-Misi",
  description:
    "Profil resmi, peran organisasi, serta Visi dan Misi OSIS & MPK SMK Negeri 1 Cianjur (ZIEBAZOKA).",
};

interface AboutPageProps {
  searchParams: Promise<{ periode?: string }>;
}

export default async function AboutPage({ searchParams }: AboutPageProps) {
  const { periode } = await searchParams;
  const { settings, activePeriod, isDefaultPeriod, osis } =
    await getPublicSiteData(periode);
  const { copy } = settings;

  const hasVisionMission =
    Boolean(activePeriod.vision) || activePeriod.missions.length > 0;

  const withPeriod = (href: string) => {
    if (isDefaultPeriod) return href;
    const separator = href.includes("?") ? "&" : "?";
    return `${href}${separator}periode=${encodeURIComponent(activePeriod.slug)}`;
  };

  return (
    <div>
      {/* Page Intro */}
      <section className="border-b border-border bg-surface py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-accent">
                {copy.about.eyebrow} &middot; Periode {activePeriod.label}
              </p>
              <h1 className="text-3xl font-extrabold text-primary sm:text-4xl">
                {copy.about.titlePrefix}{" "}
                {activePeriod.cabinetName || settings.orgName} —{" "}
                {settings.orgFullName}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-text-muted">
                {copy.hero.description}
              </p>
            </div>
            <div className="flex justify-start lg:col-span-4 lg:justify-end">
              <div className="flex items-center gap-3 rounded-xl border border-border bg-background p-5 shadow-sm">
                <Image
                  src={FIXED_LOGOS.school}
                  alt={`Logo ${settings.schoolName}`}
                  width={64}
                  height={64}
                  className="h-16 w-16 object-contain"
                />
                <Image
                  src={settings.logoUrl}
                  alt={`Logo ${settings.orgName}`}
                  width={72}
                  height={72}
                  className="h-18 w-auto object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Visi & Misi */}
      <section className="border-b border-border bg-background py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeader
            eyebrow={copy.about.visionMissionEyebrow}
            title={`${copy.about.visionMissionTitle} Periode ${activePeriod.label}`}
            description={copy.about.visionMissionDescription}
          />

          {!hasVisionMission ? (
            <EmptyState
              icon={<Compass className="h-5 w-5" aria-hidden="true" />}
              title={copy.about.visionMissionEmptyTitle}
              description={copy.about.visionMissionEmptyDescription}
              actionLabel="Lihat Struktur Kepengurusan"
              actionHref={withPeriod("/kepengurusan")}
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {activePeriod.vision ? (
                <article className="rounded-xl border border-border bg-primary p-8 text-text-on-primary lg:col-span-5">
                  <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-white">
                    <Target className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-300">
                    Visi
                  </h3>
                  <p className="mt-3 font-heading text-xl font-bold leading-snug text-white">
                    {activePeriod.vision}
                  </p>
                </article>
              ) : null}

              <article className="rounded-xl border border-border bg-surface p-8 lg:col-span-7">
                <h3 className="text-xs font-semibold uppercase tracking-widest text-accent">
                  Misi
                </h3>
                <ol className="mt-4 space-y-3">
                  {activePeriod.missions.map((mission, index) => (
                    <li
                      key={`${index}-${mission}`}
                      className="flex items-start gap-3"
                    >
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-text-on-primary">
                        {index + 1}
                      </span>
                      <span className="text-sm leading-relaxed text-primary">
                        {mission}
                      </span>
                    </li>
                  ))}
                </ol>
              </article>
            </div>
          )}
        </div>
      </section>

      {/* Peran MPK vs OSIS */}
      <section className="border-b border-border bg-surface py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeader
            eyebrow={copy.about.rolesEyebrow}
            title={copy.about.rolesTitle}
            description={copy.about.rolesDescription}
          />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <article className="rounded-xl border border-border bg-background p-7">
              <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-xl border border-border bg-surface p-2">
                <Image
                  src={FIXED_LOGOS.mpk}
                  alt="Logo MPK SMK Negeri 1 Cianjur"
                  width={44}
                  height={44}
                  className="h-10 w-10 object-contain"
                />
              </div>
              <h3 className="text-lg font-extrabold text-primary">
                {copy.about.mpkRoleTitle}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-text-muted">
                {copy.about.mpkRolePoints.map((point) => (
                  <li key={point}>&bull; {point}</li>
                ))}
              </ul>
            </article>

            <article className="rounded-xl border border-border bg-background p-7">
              <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-xl border border-border bg-surface p-2">
                <Image
                  src={FIXED_LOGOS.osis}
                  alt="Logo OSIS"
                  width={44}
                  height={44}
                  className="h-10 w-10 object-contain"
                />
              </div>
              <h3 className="text-lg font-extrabold text-primary">
                {copy.about.osisRoleTitle}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-text-muted">
                {copy.about.osisRolePoints.map((point) => (
                  <li key={point}>&bull; {point}</li>
                ))}
              </ul>
            </article>
          </div>
        </div>
      </section>

      {/* Ringkasan Seksi Bidang */}
      {osis.sekbids.length > 0 ? (
        <section className="bg-background py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeader
              eyebrow={copy.about.sekbidEyebrow}
              title={`${osis.sekbids.length} ${copy.about.sekbidTitle} ${activePeriod.label}`}
              description={copy.about.sekbidDescription}
              action={
                <Link
                  href={withPeriod("/kepengurusan?tab=osis")}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:text-accent-hover"
                >
                  Lihat di Halaman Kepengurusan
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              }
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {osis.sekbids.map((sekbid) => (
                <article
                  key={sekbid.id}
                  className="flex items-start gap-4 rounded-xl border border-border bg-background p-5"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface font-heading text-sm font-extrabold text-primary">
                    {String(sekbid.number).padStart(2, "0")}
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                      {sekbid.code}
                    </p>
                    <h3 className="mt-0.5 text-sm font-bold leading-snug text-primary">
                      {sekbid.name}
                    </h3>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
