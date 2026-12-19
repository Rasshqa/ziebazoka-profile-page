import { ArrowUpRight, Clock, Instagram, Mail, MapPin } from "lucide-react";
import type { Metadata } from "next";
import { getPublicSiteData } from "@/lib/services/public-service";

export const metadata: Metadata = {
  title: "Kontak Resmi",
  description:
    "Kanal komunikasi resmi, media sosial, dan lokasi SMK Negeri 1 Cianjur untuk OSIS & MPK (ZIEBAZOKA).",
};

interface ContactPageProps {
  searchParams: Promise<{ periode?: string }>;
}

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const { periode } = await searchParams;
  const { settings } = await getPublicSiteData(periode);
  const { copy, contact } = settings;

  const mapQuery = encodeURIComponent(
    `${settings.schoolName}, ${contact.address}, ${contact.city}`,
  );
  const mapEmbedUrl = `https://maps.google.com/maps?q=${mapQuery}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
  const mapOpenUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

  return (
    <div>
      {/* Page Header */}
      <section className="border-b border-border bg-surface py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-accent">
            {copy.contact.eyebrow} &middot; {settings.orgName}
          </p>
          <h1 className="text-3xl font-extrabold text-primary sm:text-4xl">
            {copy.contact.title}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-text-muted">
            {copy.contact.description}
          </p>
        </div>
      </section>

      {/* Contact Cards */}
      <section className="bg-background py-14 sm:py-16">
        <div className="mx-auto max-w-6xl space-y-10 px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Media Sosial */}
            <div className="space-y-5 lg:col-span-5">
              <div className="rounded-xl border border-border bg-primary p-7 text-text-on-primary">
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-300">
                  {copy.contact.socialCardEyebrow}
                </p>
                <h2 className="mt-1.5 text-xl font-extrabold text-white">
                  {copy.contact.socialCardTitle}
                </h2>
                <p className="mt-2 text-sm text-slate-300">
                  {copy.contact.socialCardDescription}
                </p>

                <div className="mt-6 space-y-3">
                  {contact.socials.map((social) => (
                    <a
                      key={`${social.platform}-${social.handle}`}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-lg border border-white/15 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
                    >
                      <span className="flex items-center gap-3">
                        <Instagram className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {social.platform} &middot; {social.handle}
                        </span>
                      </span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Jam Layanan & Korespondensi */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
              <article className="rounded-xl border border-border bg-surface p-6">
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-text-on-primary">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="text-base font-bold text-primary">
                  Lokasi Sekolah
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-text-muted">
                  {settings.schoolName}
                  <br />
                  {contact.address}
                  <br />
                  {contact.city}
                </p>
              </article>

              <article className="rounded-xl border border-border bg-surface p-6">
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-text-on-primary">
                  <Clock className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="text-base font-bold text-primary">
                  {copy.contact.hoursTitle}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-text-muted">
                  {contact.operationalHours}
                </p>
                <p className="mt-2 text-xs text-text-muted">
                  {copy.contact.hoursNote}
                </p>
              </article>

              <article className="rounded-xl border border-border bg-surface p-6 sm:col-span-2">
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-text-on-primary">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="text-base font-bold text-primary">
                  {copy.contact.mailTitle}
                </h2>
                {contact.email ? (
                  <p className="mt-2 text-sm text-text-muted">
                    Kirim surat resmi atau proposal kerja sama ke{" "}
                    <a
                      href={`mailto:${contact.email}`}
                      className="font-semibold text-accent hover:underline"
                    >
                      {contact.email}
                    </a>
                    .
                  </p>
                ) : (
                  <p className="mt-2 text-sm leading-relaxed text-text-muted">
                    {copy.contact.mailFallbackNote}
                  </p>
                )}
              </article>
            </div>
          </div>

          {/* Peta Interaktif Lokasi Sekolah */}
          <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                  Peta Interaktif
                </p>
                <h2 className="mt-0.5 text-lg font-extrabold text-primary">
                  Lokasi {settings.schoolName}
                </h2>
              </div>
              <a
                href={mapOpenUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3.5 py-2 text-xs font-semibold text-primary transition-colors hover:border-primary hover:bg-primary hover:text-text-on-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Buka di Google Maps
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
            <div className="relative h-[360px] w-full sm:h-[420px]">
              <iframe
                title={`Peta lokasi ${settings.schoolName}`}
                src={mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
