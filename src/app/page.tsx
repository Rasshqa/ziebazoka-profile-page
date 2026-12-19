import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Camera,
  CheckCircle2,
  Compass,
  Eye,
  Target,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { MemberCarousel } from "@/components/sections/member-carousel";
import { Reveal } from "@/components/ui/reveal";
import { EmptyState, SectionHeader } from "@/components/ui/state-views";
import { FIXED_LOGOS } from "@/lib/defaults/site-defaults";
import { getPublicSiteData } from "@/lib/services/public-service";

interface HomePageProps {
  searchParams: Promise<{ periode?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const { periode } = await searchParams;
  const {
    settings,
    activePeriod,
    isDefaultPeriod,
    mpk,
    osis,
    programs,
    gallery,
  } = await getPublicSiteData(periode);

  const { copy } = settings;
  const primarySocial = settings.contact.socials[0];
  const withPeriod = (href: string) => {
    if (isDefaultPeriod) return href;
    const separator = href.includes("?") ? "&" : "?";
    return `${href}${separator}periode=${encodeURIComponent(activePeriod.slug)}`;
  };

  const hasVision = Boolean(activePeriod.vision);
  const hasMissions = activePeriod.missions.length > 0;

  return (
    <div>
      {/* 1. HERO FULL-SCREEN (100vh): Foto bersama full-bleed + Teks Display Kiri + Perisai ZIEBAZOKA Kanan */}
      <section className="relative isolate flex min-h-screen items-center overflow-hidden bg-primary pt-16">
        {activePeriod.heroImageUrl ? (
          <Image
            src={activePeriod.heroImageUrl}
            alt={`Foto bersama pengurus ${settings.orgName} Periode ${activePeriod.label}`}
            fill
            priority
            sizes="100vw"
            className="-z-20 object-cover object-center"
          />
        ) : null}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-r from-primary/90 via-primary/70 to-primary/40"
        />

        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="animate-fade-up max-w-2xl text-text-on-primary">
            <div className="mb-5 inline-flex items-center rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-white backdrop-blur-sm">
              {copy.hero.badgePrefix} {activePeriod.label} &middot;{" "}
              {settings.schoolAlias}
            </div>

            <h1 className="font-display text-6xl font-bold uppercase leading-[0.98] tracking-tight text-white sm:text-7xl lg:text-8xl">
              {activePeriod.cabinetName || settings.orgName}
              <span className="mt-3 block font-heading text-2xl font-bold normal-case tracking-tight text-slate-200 sm:text-3xl lg:text-4xl">
                {settings.orgFullName}
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">
              {copy.hero.tagline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href={withPeriod("/kepengurusan")}
                className="inline-flex items-center gap-2 rounded-xl bg-background px-6 py-3.5 text-sm font-semibold text-primary shadow-md transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
              >
                {copy.hero.primaryCtaLabel}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href={withPeriod("/tentang")}
                className="inline-flex items-center gap-2 rounded-xl border border-white/60 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
              >
                {copy.hero.secondaryCtaLabel}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. VISI & MISI (Centered Editorial + Radial Glow Halus ZIEBAZOKA) */}
      <section
        id="visi"
        className="relative overflow-hidden border-b border-border bg-background py-20 lg:py-24"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(37,99,235,0.08),_transparent_65%)]"
        />
        <Reveal className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-primary text-text-on-primary shadow-lg">
            <Eye className="h-7 w-7" aria-hidden="true" />
          </div>
          <p className="inline-flex rounded-full bg-surface px-4 py-1 text-xs font-bold uppercase tracking-widest text-accent">
            {copy.about.visionMissionEyebrow} &middot; {activePeriod.label}
          </p>
          <h2 className="mt-4 text-3xl font-extrabold text-primary sm:text-4xl">
            Visi Kami
          </h2>

          {hasVision ? (
            <p className="mt-6 font-heading text-2xl font-bold leading-snug text-primary sm:text-3xl lg:text-4xl">
              &ldquo;{activePeriod.vision}&rdquo;
            </p>
          ) : (
            <div className="mx-auto mt-8 max-w-2xl">
              <EmptyState
                icon={<Compass className="h-5 w-5" aria-hidden="true" />}
                title={copy.about.visionMissionEmptyTitle}
                description={copy.about.visionMissionEmptyDescription}
                actionLabel="Pelajari Profil Organisasi"
                actionHref={withPeriod("/tentang")}
              />
            </div>
          )}
        </Reveal>

        {/* Misi Grid 2x2 */}
        {hasMissions ? (
          <div id="misi" className="relative mx-auto mt-20 max-w-6xl px-4 sm:px-6">
            <div className="mx-auto mb-10 max-w-2xl text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-text-on-primary shadow-lg">
                <Target className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="inline-flex rounded-full bg-surface px-4 py-1 text-xs font-bold uppercase tracking-widest text-accent">
                Misi Kami
              </p>
              <h3 className="mt-3 text-2xl font-extrabold text-primary sm:text-3xl">
                Langkah Strategis Kami
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {activePeriod.missions.map((mission, idx) => (
                <article
                  key={`${idx}-${mission}`}
                  className="rounded-xl border border-border bg-background p-6 shadow-md transition-shadow hover:shadow-lg"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary font-heading text-sm font-extrabold text-text-on-primary">
                      {idx + 1}
                    </span>
                    <CheckCircle2
                      className="h-5 w-5 text-accent"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-base leading-relaxed text-primary">
                    {mission}
                  </p>
                </article>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {/* 3. SINERGI MPK & OSIS (Logo MPK & OSIS khusus di kartu masing-masing) */}
      {copy.homeSections.showDualBody ? (
        <section className="border-b border-border bg-surface py-20">
          <Reveal className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeader
              eyebrow={copy.homeSections.dualBodyEyebrow}
              title={copy.homeSections.dualBodyTitle}
              description={copy.homeSections.dualBodyDescription}
              align="center"
            />

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <article className="flex flex-col justify-between rounded-xl border border-border bg-background p-7 shadow-md transition-shadow hover:shadow-lg">
                <div>
                  <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-xl border border-border bg-surface p-2">
                    <Image
                      src={FIXED_LOGOS.mpk}
                      alt="Logo MPK SMK Negeri 1 Cianjur"
                      width={44}
                      height={44}
                      className="h-10 w-10 object-contain"
                    />
                  </div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                    {copy.homeSections.mpkCardEyebrow}
                  </p>
                  <h3 className="mt-1 text-xl font-extrabold text-primary">
                    {copy.homeSections.mpkCardTitle}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-text-muted">
                    {copy.homeSections.mpkCardDescription}
                  </p>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-sm">
                  <span className="font-medium text-text-muted">
                    Periode {activePeriod.label}
                  </span>
                  <Link
                    href={withPeriod("/kepengurusan?tab=mpk")}
                    className="inline-flex items-center gap-1 font-semibold text-accent hover:text-accent-hover"
                  >
                    Lihat MPK
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>

              <article className="flex flex-col justify-between rounded-xl border border-border bg-background p-7 shadow-md transition-shadow hover:shadow-lg">
                <div>
                  <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-xl border border-border bg-surface p-2">
                    <Image
                      src={FIXED_LOGOS.osis}
                      alt="Logo OSIS"
                      width={44}
                      height={44}
                      className="h-10 w-10 object-contain"
                    />
                  </div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                    {copy.homeSections.osisCardEyebrow}
                  </p>
                  <h3 className="mt-1 text-xl font-extrabold text-primary">
                    {copy.homeSections.osisCardTitle}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-text-muted">
                    {copy.homeSections.osisCardDescription}
                  </p>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-sm">
                  <span className="font-medium text-text-muted">
                    Periode {activePeriod.label}
                  </span>
                  <Link
                    href={withPeriod("/kepengurusan?tab=osis")}
                    className="inline-flex items-center gap-1 font-semibold text-accent hover:text-accent-hover"
                  >
                    Lihat OSIS
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            </div>
          </Reveal>
        </section>
      ) : null}

      {/* 4. PROGRAM KERJA UNGGULAN (Alternating 2-Kolom seperti referensi) */}
      {copy.homeSections.showPrograms ? (
        <section
          id="program-kerja"
          className="border-b border-border bg-background py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeader
              eyebrow={copy.homeSections.programsEyebrow}
              title={`${copy.homeSections.programsTitle} ${activePeriod.label}`}
              description={copy.programs.description}
              align="center"
            />

            {programs.length === 0 ? (
              <div className="mx-auto max-w-2xl">
                <EmptyState
                  icon={<CalendarDays className="h-5 w-5" aria-hidden="true" />}
                  title={copy.programs.emptyTitle}
                  description={copy.programs.emptyDescription}
                  actionLabel="Lihat Daftar Program Kerja"
                  actionHref={withPeriod("/program-kerja")}
                />
              </div>
            ) : (
              <div className="space-y-12">
                {programs.slice(0, 4).map((item, idx) => {
                  const isReversed = idx % 2 === 1;
                  return (
                    <article
                      key={item.id}
                      className="grid grid-cols-1 items-center gap-8 rounded-2xl border border-border bg-surface/50 p-6 shadow-sm md:grid-cols-12 md:p-8"
                    >
                      <div
                        className={`md:col-span-5 ${
                          isReversed ? "md:order-2" : ""
                        }`}
                      >
                        <div className="flex flex-col justify-between rounded-xl bg-primary p-7 text-text-on-primary shadow-md">
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/15 font-heading text-base font-extrabold text-white">
                              {idx + 1}
                            </span>
                            <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white">
                              {item.status}
                            </span>
                          </div>
                          <div className="mt-10">
                            <p className="text-xs font-semibold uppercase tracking-widest text-slate-300">
                              {item.organization} &middot; {item.unit}
                            </p>
                            {item.schedule ? (
                              <p className="mt-1 text-sm font-medium text-white">
                                Jadwal: {item.schedule}
                              </p>
                            ) : null}
                          </div>
                        </div>
                      </div>

                      <div
                        className={`md:col-span-7 ${
                          isReversed ? "md:order-1" : ""
                        }`}
                      >
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary font-heading text-sm font-extrabold text-text-on-primary">
                          {idx + 1}
                        </span>
                        <h3 className="mt-4 text-2xl font-extrabold text-primary sm:text-3xl">
                          {item.title}
                        </h3>
                        <p className="mt-3 text-base leading-relaxed text-text-muted">
                          {item.summary}
                        </p>
                        <Link
                          href={withPeriod("/program-kerja")}
                          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-text-on-primary transition-colors hover:bg-primary-hover"
                        >
                          Lihat Lebih Detail
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      ) : null}

      {/* 5. KEPENGURUSAN LANGSUNG DI BERANDA (Pengurus Inti Carousel + Kartu Komisi & Sekbid Berwarna Lembut) */}
      {copy.homeSections.showCommissions ? (
        <section
          id="kepengurusan"
          className="border-b border-border bg-surface py-20"
        >
          <Reveal className="mx-auto max-w-6xl space-y-16 px-4 sm:px-6">
            <SectionHeader
              eyebrow={`Kepengurusan ${activePeriod.label}`}
              title={`Struktur ${activePeriod.cabinetName || settings.orgName}`}
              description={copy.leadership.description}
              align="center"
            />

            {/* Pengurus Inti MPK Spotlight Carousel */}
            {mpk.bph.length > 0 ? (
              <div>
                <div className="mb-6 flex items-center justify-between gap-4">
                  <h3 className="text-2xl font-extrabold text-primary">
                    {copy.leadership.bphMpkTitle}
                  </h3>
                  <Link
                    href={withPeriod("/kepengurusan?tab=mpk")}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:text-accent-hover"
                  >
                    Detail Lengkap
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
                <MemberCarousel
                  items={mpk.bph}
                  size="hero"
                  ariaLabel={copy.leadership.bphMpkTitle}
                />
              </div>
            ) : null}

            {/* Pengurus Inti OSIS Spotlight Carousel */}
            {osis.bph.length > 0 ? (
              <div className="border-t border-border pt-14">
                <div className="mb-6 flex items-center justify-between gap-4">
                  <h3 className="text-2xl font-extrabold text-primary">
                    {copy.leadership.bphOsisTitle}
                  </h3>
                  <Link
                    href={withPeriod("/kepengurusan?tab=osis")}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:text-accent-hover"
                  >
                    Detail Lengkap
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
                <MemberCarousel
                  items={osis.bph}
                  size="hero"
                  ariaLabel={copy.leadership.bphOsisTitle}
                />
              </div>
            ) : null}

            {/* Komisi MPK Soft Cards */}
            {mpk.commissions.length > 0 ? (
              <div>
                <h3 className="mb-5 text-xl font-extrabold text-primary">
                  {copy.leadership.commissionsTitle}
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {mpk.commissions.map((commission) => (
                    <article
                      key={commission.id}
                      className="flex flex-col justify-between rounded-xl border border-primary/15 bg-primary/[0.04] p-5 transition-colors hover:border-primary/35"
                    >
                      <div>
                        <span className="inline-flex rounded-md bg-primary px-2.5 py-0.5 text-xs font-bold text-text-on-primary">
                          {commission.code}
                        </span>
                        <h4 className="mt-3 text-base font-bold text-primary">
                          {commission.name}
                        </h4>
                        <p className="mt-1 text-xs text-text-muted">
                          {commission.overseesSummary}
                        </p>
                      </div>
                      <Link
                        href={withPeriod("/kepengurusan?tab=mpk")}
                        className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-accent hover:text-accent-hover"
                      >
                        Lihat Selengkapnya
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </article>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Seksi Bidang OSIS Soft Blue Cards (seperti referensi) */}
            {osis.sekbids.length > 0 ? (
              <div>
                <h3 className="mb-5 text-xl font-extrabold text-primary">
                  {copy.leadership.sekbidTitle}
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {osis.sekbids.map((sekbid) => (
                    <article
                      key={sekbid.id}
                      className="flex flex-col justify-between rounded-xl border border-accent/15 bg-accent/[0.06] p-5 transition-colors hover:border-accent/40"
                    >
                      <div>
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-background font-heading text-xs font-extrabold text-primary shadow-xs">
                          {String(sekbid.number).padStart(2, "0")}
                        </span>
                        <h4 className="mt-3 text-sm font-bold leading-snug text-primary">
                          {sekbid.name}
                        </h4>
                      </div>
                      <Link
                        href={withPeriod("/kepengurusan?tab=osis")}
                        className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-accent hover:text-accent-hover"
                      >
                        Lihat Selengkapnya
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </article>
                  ))}
                </div>
              </div>
            ) : null}
          </Reveal>
        </section>
      ) : null}

      {/* 6. GALERI (2-Baris Marquee Horizontal saat ada foto, Empty State bersih saat kosong) */}
      {copy.homeSections.showGallery ? (
        <section
          id="galeri"
          className="overflow-hidden border-b border-border bg-background py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeader
              eyebrow={copy.homeSections.galleryEyebrow}
              title={copy.homeSections.galleryTitle}
              description={copy.gallery.description}
              align="center"
            />
          </div>

          {gallery.length === 0 ? (
            <div className="mx-auto max-w-2xl px-4 sm:px-6">
              <EmptyState
                icon={<Camera className="h-5 w-5" aria-hidden="true" />}
                title={copy.gallery.emptyTitle}
                description={copy.gallery.emptyDescription}
                actionLabel={
                  primarySocial
                    ? `Ikuti ${primarySocial.handle}`
                    : "Hubungi Kami"
                }
                actionHref={
                  primarySocial ? primarySocial.url : withPeriod("/kontak")
                }
                external={Boolean(primarySocial)}
              />
            </div>
          ) : (
            <div className="space-y-5 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
              <div className="flex w-max gap-5 animate-marquee-left">
                {[...gallery, ...gallery].map((photo, idx) => (
                  <figure
                    key={`row1-${photo.id}-${idx}`}
                    className="relative h-48 w-72 shrink-0 overflow-hidden rounded-xl border border-border bg-surface shadow-md"
                  >
                    <Image
                      src={photo.imageUrl}
                      alt={photo.alt}
                      fill
                      sizes="288px"
                      className="object-cover"
                    />
                  </figure>
                ))}
              </div>
              {gallery.length >= 2 ? (
                <div className="flex w-max gap-5 animate-marquee-right">
                  {[...gallery.slice().reverse(), ...gallery.slice().reverse()].map(
                    (photo, idx) => (
                      <figure
                        key={`row2-${photo.id}-${idx}`}
                        className="relative h-48 w-72 shrink-0 overflow-hidden rounded-xl border border-border bg-surface shadow-md"
                      >
                        <Image
                          src={photo.imageUrl}
                          alt={photo.alt}
                          fill
                          sizes="288px"
                          className="object-cover"
                        />
                      </figure>
                    ),
                  )}
                </div>
              ) : null}
            </div>
          )}
        </section>
      ) : null}

      {/* 7. CONTACT CTA BANNER */}
      {copy.homeSections.showContactBanner ? (
        <section className="bg-surface py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-border bg-primary p-8 text-text-on-primary shadow-md sm:p-10 md:flex-row md:items-center">
              <div className="max-w-xl">
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-300">
                  {copy.homeSections.contactBannerEyebrow}
                </p>
                <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
                  {copy.homeSections.contactBannerTitle}
                </h2>
                <p className="mt-2 text-sm text-slate-300">
                  {copy.homeSections.contactBannerDescription}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href={withPeriod("/kontak")}
                  className="inline-flex items-center gap-2 rounded-xl bg-background px-5 py-3 text-sm font-semibold text-primary transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
                >
                  {copy.homeSections.contactBannerCtaLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                {primarySocial ? (
                  <a
                    href={primarySocial.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
                  >
                    {primarySocial.handle}
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
