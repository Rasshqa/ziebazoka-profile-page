import { Camera } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { EmptyState } from "@/components/ui/state-views";
import { getPublicSiteData } from "@/lib/services/public-service";

export const metadata: Metadata = {
  title: "Galeri Kegiatan",
  description:
    "Dokumentasi foto kegiatan resmi OSIS & MPK SMK Negeri 1 Cianjur (ZIEBAZOKA).",
};

interface GalleryPageProps {
  searchParams: Promise<{ periode?: string }>;
}

export default async function GalleryPage({ searchParams }: GalleryPageProps) {
  const { periode } = await searchParams;
  const { settings, activePeriod, gallery } = await getPublicSiteData(periode);
  const { copy } = settings;
  const primarySocial = settings.contact.socials[0];

  return (
    <div>
      {/* Page Header */}
      <section className="border-b border-border bg-surface py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-accent">
            {copy.gallery.eyebrow} &middot; Periode {activePeriod.label}
          </p>
          <h1 className="text-3xl font-extrabold text-primary sm:text-4xl">
            {copy.gallery.title}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-text-muted">
            {copy.gallery.description}
          </p>
        </div>
      </section>

      {/* Gallery Grid / Empty State */}
      <section className="bg-background py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {gallery.length === 0 ? (
            <EmptyState
              icon={<Camera className="h-5 w-5" aria-hidden="true" />}
              title={copy.gallery.emptyTitle}
              description={copy.gallery.emptyDescription}
              actionLabel={
                primarySocial
                  ? `Lihat di ${primarySocial.platform} ${primarySocial.handle}`
                  : "Hubungi Kami"
              }
              actionHref={primarySocial ? primarySocial.url : "/kontak"}
              external={Boolean(primarySocial)}
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.map((item) => (
                <figure
                  key={item.id}
                  className="overflow-hidden rounded-xl border border-border bg-background transition-shadow hover:shadow-sm"
                >
                  <div className="relative aspect-[16/10] w-full bg-surface">
                    <Image
                      src={item.imageUrl}
                      alt={item.alt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="p-5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-accent">
                        {item.category}
                      </span>
                      <span className="text-text-muted">{item.date}</span>
                    </div>
                    <h2 className="mt-1.5 text-base font-bold text-primary">
                      {item.title}
                    </h2>
                    {item.caption ? (
                      <p className="mt-1.5 text-sm text-text-muted">
                        {item.caption}
                      </p>
                    ) : null}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
