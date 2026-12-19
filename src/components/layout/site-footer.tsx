import { ArrowUpRight, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { FIXED_LOGOS } from "@/lib/defaults/site-defaults";
import type { PublicSiteSettings } from "@/lib/repositories/public-repository";

interface SiteFooterProps {
  settings: PublicSiteSettings;
}

export function SiteFooter({ settings }: SiteFooterProps) {
  const footerLinks = [
    { href: "/", label: settings.copy.nav.home },
    { href: "/tentang", label: settings.copy.nav.about },
    { href: "/kepengurusan", label: settings.copy.nav.leadership },
    { href: "/program-kerja", label: settings.copy.nav.programs },
    { href: "/galeri", label: settings.copy.nav.gallery },
    { href: "/kontak", label: settings.copy.nav.contact },
  ];

  return (
    <footer className="border-t border-border bg-primary text-text-on-primary">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <Image
                src={FIXED_LOGOS.school}
                alt={`Logo ${settings.schoolName}`}
                width={44}
                height={44}
                className="h-11 w-11 object-contain"
              />
              <span aria-hidden="true" className="h-8 w-px bg-white/20" />
              <Image
                src={settings.logoUrl}
                alt={`Logo ${settings.orgName}`}
                width={44}
                height={44}
                className="h-11 w-11 object-contain"
              />
              <div>
                <p className="font-heading text-base font-extrabold tracking-tight">
                  {settings.orgName}
                </p>
                <p className="text-xs text-slate-300">{settings.orgFullName}</p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-300">
              {settings.copy.hero.tagline}
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-300">
              Navigasi
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {footerLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-300">
              Kontak &amp; Media Sosial
            </h2>
            <div className="mt-4 space-y-3 text-sm text-slate-300">
              <p className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                  aria-hidden="true"
                />
                <span>
                  {settings.schoolName}, {settings.contact.address},{" "}
                  {settings.contact.city}
                </span>
              </p>

              <div className="flex flex-wrap gap-2">
                {settings.contact.socials.map((social) => (
                  <a
                    key={`${social.platform}-${social.handle}`}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
                  >
                    <span>
                      {social.platform}: {social.handle}
                    </span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>&copy; {settings.copy.footer.copyrightText}</p>
          <p>{settings.copy.footer.creditText}</p>
        </div>
      </div>
    </footer>
  );
}
