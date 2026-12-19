"use client";

import { ChevronDown, UserCheck } from "lucide-react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { MemberCarousel } from "@/components/sections/member-carousel";
import { Reveal } from "@/components/ui/reveal";
import { EmptyState } from "@/components/ui/state-views";
import { FIXED_LOGOS } from "@/lib/defaults/site-defaults";
import type {
  PublicCommission,
  PublicOfficer,
  PublicSekbid,
} from "@/lib/repositories/public-repository";
import type { SiteCopy } from "@/lib/schemas/cms";

interface LeadershipTabsProps {
  periodLabel: string;
  mpkBph: PublicOfficer[];
  mpkCommissions: PublicCommission[];
  osisBph: PublicOfficer[];
  osisSekbids: PublicSekbid[];
  copy: SiteCopy["leadership"];
  instagramUrl?: string;
}

type ActiveTab = "mpk" | "osis";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function CutoutMemberFigure({
  name,
  role,
  photoUrl,
  featured = false,
}: {
  name: string;
  role: string;
  photoUrl?: string | null;
  featured?: boolean;
}) {
  return (
    <figure className="group flex flex-col items-center text-center">
      <div
        className={`relative flex items-end justify-center transition-transform duration-500 ease-out group-hover:-translate-y-2 ${
          featured
            ? "h-60 w-48 sm:h-72 sm:w-56"
            : "h-44 w-36 sm:h-52 sm:w-40"
        }`}
      >
        {/* Subtle spotlight glow behind transparent PNG figure */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-4 bottom-0 rounded-full bg-accent/10 blur-2xl transition-opacity duration-500 group-hover:bg-accent/20 ${
            featured ? "h-36" : "h-24"
          }`}
        />

        {photoUrl ? (
          <Image
            src={photoUrl}
            alt={`Foto ${name}, ${role}`}
            fill
            sizes={featured ? "224px" : "160px"}
            className="object-contain object-bottom drop-shadow-[0_14px_22px_rgba(11,19,43,0.18)]"
          />
        ) : (
          <div
            aria-hidden="true"
            className={`relative flex flex-col items-center justify-end overflow-hidden rounded-t-full bg-gradient-to-b from-primary/90 via-primary/80 to-primary/15 text-white ${
              featured ? "h-52 w-40 sm:h-60 sm:w-44" : "h-36 w-28 sm:h-44 sm:w-32"
            }`}
          >
            <span
              className={`mb-auto mt-8 font-display font-bold tracking-wider text-white/95 ${
                featured ? "text-4xl sm:text-5xl" : "text-2xl sm:text-3xl"
              }`}
            >
              {getInitials(name)}
            </span>
          </div>
        )}
      </div>

      {/* Grounding line + clean typography (tanpa card kaku) */}
      <div className="mt-3 w-full max-w-[200px] border-t border-border/80 pt-3">
        <p
          className={`font-semibold uppercase tracking-widest text-accent ${
            featured ? "text-xs" : "text-[10px]"
          }`}
        >
          {role}
        </p>
        <figcaption
          className={`mt-0.5 font-heading font-extrabold leading-snug text-primary ${
            featured ? "text-xl sm:text-2xl" : "text-sm sm:text-base"
          }`}
        >
          {name}
        </figcaption>
      </div>
    </figure>
  );
}

export function LeadershipTabs({
  periodLabel,
  mpkBph,
  mpkCommissions,
  osisBph,
  osisSekbids,
  copy,
  instagramUrl,
}: LeadershipTabsProps) {
  const searchParams = useSearchParams();
  const initialTab: ActiveTab =
    searchParams.get("tab") === "osis" ? "osis" : "mpk";
  const [activeTab, setActiveTab] = useState<ActiveTab>(initialTab);
  const [expandedUnits, setExpandedUnits] = useState<Record<string, boolean>>(
    {},
  );

  useEffect(() => {
    const param = searchParams.get("tab");
    if (param === "osis" || param === "mpk") {
      setActiveTab(param);
    } else {
      setActiveTab("mpk");
    }
  }, [searchParams]);

  function toggleUnit(unitKey: string) {
    setExpandedUnits((prev) => ({
      ...prev,
      [unitKey]: !prev[unitKey],
    }));
  }

  return (
    <div>
      {/* Tab Switcher */}
      <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Pilih badan kepengurusan"
          className="inline-flex w-full rounded-xl border border-border bg-surface p-1.5 sm:w-auto"
        >
          <button
            type="button"
            role="tab"
            id="tab-mpk"
            aria-selected={activeTab === "mpk"}
            aria-controls="panel-mpk"
            onClick={() => setActiveTab("mpk")}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 sm:flex-initial ${
              activeTab === "mpk"
                ? "bg-primary text-text-on-primary shadow-sm"
                : "text-text-muted hover:text-primary"
            }`}
          >
            <Image
              src={FIXED_LOGOS.mpk}
              alt=""
              width={20}
              height={20}
              aria-hidden="true"
              className="h-5 w-5 rounded-full bg-white object-contain p-0.5"
            />
            <span>MPK</span>
          </button>

          <button
            type="button"
            role="tab"
            id="tab-osis"
            aria-selected={activeTab === "osis"}
            aria-controls="panel-osis"
            onClick={() => setActiveTab("osis")}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 sm:flex-initial ${
              activeTab === "osis"
                ? "bg-primary text-text-on-primary shadow-sm"
                : "text-text-muted hover:text-primary"
            }`}
          >
            <Image
              src={FIXED_LOGOS.osis}
              alt=""
              width={20}
              height={20}
              aria-hidden="true"
              className="h-5 w-5 rounded-full bg-white object-contain p-0.5"
            />
            <span>OSIS</span>
          </button>
        </div>

        <p className="text-xs font-medium text-text-muted">
          Periode Kepengurusan{" "}
          <span className="font-semibold text-primary">{periodLabel}</span>
        </p>
      </div>

      {/* Tab Panel: MPK */}
      {activeTab === "mpk" ? (
        <div
          key="panel-mpk"
          role="tabpanel"
          id="panel-mpk"
          aria-labelledby="tab-mpk"
          className="animate-fade-up space-y-24"
        >
          {/* Pengurus Inti MPK Carousel */}
          <div>
            <div className="mb-8 text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                Pengurus Inti
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-primary sm:text-3xl">
                {copy.bphMpkTitle}
              </h2>
            </div>

            {mpkBph.length === 0 ? (
              <EmptyState
                title="Data Pengurus Inti MPK Belum Tersedia"
                description="Susunan Pengurus Inti MPK untuk periode ini akan ditampilkan segera setelah diperbarui."
              />
            ) : (
              <MemberCarousel
                items={mpkBph}
                size="hero"
                ariaLabel={copy.bphMpkTitle}
              />
            )}
          </div>

          {/* Komisi MPK — Koordinator di Paling Atas + Galeri Anggota Cutout PNG Transparan */}
          <div className="space-y-16 border-t border-border pt-16">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                Struktur Pengawasan
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-primary sm:text-3xl">
                {copy.commissionsTitle} {periodLabel}
              </h2>
              <p className="mt-2 text-sm text-text-muted">
                {copy.commissionsDescription}
              </p>
            </div>

            {mpkCommissions.length === 0 ? (
              <EmptyState
                title="Data Komisi MPK Belum Tersedia"
                description="Daftar komisi MPK untuk periode ini belum ditambahkan."
              />
            ) : (
              <div className="divide-y divide-border">
                {mpkCommissions.map((commission) => {
                  const unitKey = `mpk-${commission.id}`;
                  const isExpanded = Boolean(expandedUnits[unitKey]);

                  return (
                    <Reveal
                      key={commission.id}
                      className="py-10 first:pt-2 last:pb-0"
                    >
                      <section aria-label={`${commission.code} ${commission.name}`}>
                        {/* Header Komisi */}
                        <div className="mx-auto max-w-2xl text-center">
                          <span className="inline-flex rounded-full bg-primary px-4 py-1 text-xs font-bold uppercase tracking-wider text-text-on-primary">
                            {commission.code}
                          </span>
                          <h3 className="mt-3 text-2xl font-extrabold text-primary sm:text-3xl">
                            {commission.name}
                          </h3>
                          <p className="mt-1.5 text-sm font-medium text-accent">
                            {commission.overseesSummary}
                          </p>

                          <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                            {commission.overseesAdditional.map((extra) => (
                              <span
                                key={extra}
                                className="rounded-full border border-border bg-surface px-3 py-0.5 text-[11px] font-semibold text-primary"
                              >
                                {extra}
                              </span>
                            ))}
                            {commission.overseesSekbids.map((sekbid) => (
                              <span
                                key={sekbid.id}
                                title={sekbid.name}
                                className="rounded-full border border-border bg-surface px-3 py-0.5 text-[11px] font-semibold text-primary"
                              >
                                {sekbid.code}
                              </span>
                            ))}
                          </div>

                          <div className="mt-6 flex justify-center">
                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              aria-controls={`members-${unitKey}`}
                              onClick={() => toggleUnit(unitKey)}
                              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-surface px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-primary transition-all duration-200 hover:border-primary hover:bg-primary hover:text-text-on-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                            >
                              <span>
                                {isExpanded
                                  ? `Sembunyikan Anggota ${commission.code}`
                                  : `Lihat Anggota ${commission.code}`}
                              </span>
                              <ChevronDown
                                className={`h-4 w-4 transition-transform duration-300 ${
                                  isExpanded ? "rotate-180" : ""
                                }`}
                                aria-hidden="true"
                              />
                            </button>
                          </div>
                        </div>

                        {/* Toggleable Koordinator + Galeri Anggota */}
                        {isExpanded ? (
                          <div
                            id={`members-${unitKey}`}
                            className="animate-fade-up mt-10 space-y-12"
                          >
                            {/* Koordinator Paling Atas (Featured Center) */}
                            <div className="flex justify-center">
                              <CutoutMemberFigure
                                name={commission.coordinatorName}
                                role={`Koordinator ${commission.code}`}
                                photoUrl={commission.coordinatorPhotoUrl}
                                featured
                              />
                            </div>

                            {/* Galeri Anggota Terbuka (Tanpa Card Kaku) */}
                            {commission.members.length > 0 ? (
                              <div>
                                <p className="mb-8 text-center text-xs font-semibold uppercase tracking-widest text-text-muted">
                                  Anggota {commission.code}
                                </p>
                                <div className="grid grid-cols-2 justify-items-center gap-x-6 gap-y-10 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                                  {commission.members.map((member) => (
                                    <CutoutMemberFigure
                                      key={member.id}
                                      name={member.name}
                                      role={`Anggota ${commission.code}`}
                                      photoUrl={member.photoUrl}
                                    />
                                  ))}
                                </div>
                              </div>
                            ) : null}
                          </div>
                        ) : null}
                      </section>
                    </Reveal>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Tab Panel: OSIS */
        <div
          key="panel-osis"
          role="tabpanel"
          id="panel-osis"
          aria-labelledby="tab-osis"
          className="animate-fade-up space-y-24"
        >
          {/* Pengurus Inti OSIS Carousel */}
          <div>
            <div className="mb-8 text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                Pengurus Inti
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-primary sm:text-3xl">
                {copy.bphOsisTitle}
              </h2>
            </div>

            {osisBph.length === 0 ? (
              <EmptyState
                icon={<UserCheck className="h-5 w-5" aria-hidden="true" />}
                title={copy.bphOsisEmptyTitle}
                description={copy.bphOsisEmptyDescription}
                actionLabel={
                  instagramUrl
                    ? "Pantau Pembaruan di Instagram"
                    : "Lihat Kontak Resmi"
                }
                actionHref={instagramUrl ?? "/kontak"}
                external={Boolean(instagramUrl)}
              />
            ) : (
              <MemberCarousel
                items={osisBph}
                size="hero"
                ariaLabel={copy.bphOsisTitle}
              />
            )}
          </div>

          {/* Seksi Bidang OSIS — Koordinator Paling Atas + Galeri Anggota Terbuka */}
          <div className="space-y-12 border-t border-border pt-16">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                Bidang Pelaksana
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-primary sm:text-3xl">
                {copy.sekbidTitle} {periodLabel}
              </h2>
              <p className="mt-2 text-sm text-text-muted">
                {copy.sekbidDescription}
              </p>
            </div>

            {osisSekbids.length === 0 ? (
              <EmptyState
                title="Daftar Seksi Bidang Belum Tersedia"
                description="Seksi bidang OSIS untuk periode ini belum ditambahkan."
              />
            ) : (
              <div className="divide-y divide-border">
                {osisSekbids.map((sekbid) => {
                  const hasMembers =
                    Boolean(sekbid.coordinatorName) ||
                    sekbid.members.length > 0;
                  const unitKey = `osis-${sekbid.id}`;
                  const isExpanded = Boolean(expandedUnits[unitKey]);

                  return (
                    <Reveal
                      key={sekbid.id}
                      className="py-10 first:pt-2 last:pb-0"
                    >
                      <section aria-label={`${sekbid.code} ${sekbid.name}`}>
                        <div className="mx-auto max-w-2xl text-center">
                          <span className="inline-flex rounded-full bg-primary px-4 py-1 text-xs font-bold uppercase tracking-wider text-text-on-primary">
                            {sekbid.code}
                          </span>
                          <h3 className="mt-3 text-xl font-extrabold leading-snug text-primary sm:text-2xl">
                            {sekbid.name}
                          </h3>

                          {hasMembers ? (
                            <div className="mt-5 flex justify-center">
                              <button
                                type="button"
                                aria-expanded={isExpanded}
                                aria-controls={`members-${unitKey}`}
                                onClick={() => toggleUnit(unitKey)}
                                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-surface px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-primary transition-all duration-200 hover:border-primary hover:bg-primary hover:text-text-on-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                              >
                                <span>
                                  {isExpanded
                                    ? `Sembunyikan Anggota ${sekbid.code}`
                                    : `Lihat Anggota ${sekbid.code}`}
                                </span>
                                <ChevronDown
                                  className={`h-4 w-4 transition-transform duration-300 ${
                                    isExpanded ? "rotate-180" : ""
                                  }`}
                                  aria-hidden="true"
                                />
                              </button>
                            </div>
                          ) : null}
                        </div>

                        {hasMembers ? (
                          isExpanded ? (
                            <div
                              id={`members-${unitKey}`}
                              className="animate-fade-up mt-10 space-y-12"
                            >
                              {sekbid.coordinatorName ? (
                                <div className="flex justify-center">
                                  <CutoutMemberFigure
                                    name={sekbid.coordinatorName}
                                    role={`Koordinator ${sekbid.code}`}
                                    photoUrl={sekbid.coordinatorPhotoUrl}
                                    featured
                                  />
                                </div>
                              ) : null}

                              {sekbid.members.length > 0 ? (
                                <div className="grid grid-cols-2 justify-items-center gap-x-6 gap-y-10 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                                  {sekbid.members.map((member) => (
                                    <CutoutMemberFigure
                                      key={member.id}
                                      name={member.name}
                                      role={`Anggota ${sekbid.code}`}
                                      photoUrl={member.photoUrl}
                                    />
                                  ))}
                                </div>
                              ) : null}
                            </div>
                          ) : null
                        ) : (
                          <p className="mt-4 text-center text-xs font-medium text-text-muted">
                            Daftar koordinator &amp; anggota {sekbid.code} sedang
                            dalam tahap pembaruan.
                          </p>
                        )}
                      </section>
                    </Reveal>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
