"use client";

import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { PeriodSelector } from "@/components/layout/period-selector";
import { FIXED_LOGOS } from "@/lib/defaults/site-defaults";
import type {
  PublicPeriodSummary,
  PublicSiteSettings,
} from "@/lib/repositories/public-repository";

interface SiteHeaderProps {
  settings: PublicSiteSettings;
  periods: PublicPeriodSummary[];
}

function SiteHeaderInner({ settings, periods }: SiteHeaderProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isHome = pathname === "/";
  const isTransparent = isHome && !scrolled && !mobileMenuOpen;

  const periodeParam = searchParams.get("periode");
  const buildHref = (href: string) =>
    periodeParam ? `${href}?periode=${encodeURIComponent(periodeParam)}` : href;

  const navItems = [
    { href: "/", label: settings.copy.nav.home },
    { href: "/tentang", label: settings.copy.nav.about },
    { href: "/kepengurusan", label: settings.copy.nav.leadership },
    { href: "/program-kerja", label: settings.copy.nav.programs },
    { href: "/galeri", label: settings.copy.nav.gallery },
    { href: "/kontak", label: settings.copy.nav.contact },
  ];

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 40);
    }
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  return (
    <header
      className={`${isHome ? "fixed inset-x-0 top-0" : "sticky top-0"} z-40 transition-colors duration-200 ${
        isTransparent
          ? "border-b border-transparent bg-transparent text-white"
          : "border-b border-border bg-background/95 text-primary shadow-xs backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href={buildHref("/")}
          className="flex shrink-0 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          <Image
            src={FIXED_LOGOS.school}
            alt={`Logo ${settings.schoolName}`}
            width={40}
            height={40}
            priority
            className="h-10 w-10 object-contain"
          />
          <span
            aria-hidden="true"
            className={`hidden h-7 w-px sm:block ${
              isTransparent ? "bg-white/25" : "bg-border"
            }`}
          />
          <Image
            src={settings.logoUrl}
            alt={`Logo ${settings.orgName}`}
            width={40}
            height={40}
            priority
            className="hidden h-10 w-10 object-contain sm:block"
          />
          <div className="leading-tight">
            <span
              className={`block font-heading text-sm font-extrabold tracking-tight sm:text-base ${
                isTransparent ? "text-white" : "text-primary"
              }`}
            >
              {settings.orgName}
            </span>
            <span
              className={`hidden text-[11px] font-medium xl:block ${
                isTransparent ? "text-white/80" : "text-text-muted"
              }`}
            >
              {settings.orgFullName}
            </span>
          </div>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 lg:flex"
        >
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={buildHref(item.href)}
                aria-current={isActive ? "page" : undefined}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ${
                  isTransparent
                    ? isActive
                      ? "bg-white/15 text-white"
                      : "text-white/85 hover:bg-white/10 hover:text-white"
                    : isActive
                      ? "bg-primary text-text-on-primary"
                      : "text-text-muted hover:bg-surface hover:text-primary"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <PeriodSelector
            periods={periods}
            defaultPeriodId={settings.defaultPeriodId}
            transparent={isTransparent}
          />
        </div>

        <button
          type="button"
          aria-label={
            mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"
          }
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 lg:hidden ${
            isTransparent
              ? "border-white/30 bg-white/10 text-white hover:bg-white/20"
              : "border-border text-primary hover:bg-surface"
          }`}
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileMenuOpen ? (
        <nav
          id="mobile-navigation"
          aria-label="Navigasi mobile"
          className="border-t border-border bg-background px-4 py-4 text-primary lg:hidden"
        >
          <div className="mb-3">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
              Periode Kepengurusan
            </p>
            <PeriodSelector
              periods={periods}
              defaultPeriodId={settings.defaultPeriodId}
              compact
            />
          </div>

          <ul className="space-y-1">
            {navItems.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <li key={item.href}>
                  <Link
                    href={buildHref(item.href)}
                    aria-current={isActive ? "page" : undefined}
                    className={`block rounded-lg px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ${
                      isActive
                        ? "bg-primary text-text-on-primary"
                        : "text-text-muted hover:bg-surface hover:text-primary"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}

export function SiteHeader(props: SiteHeaderProps) {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-40 h-16 border-b border-border bg-background" />
      }
    >
      <SiteHeaderInner {...props} />
    </Suspense>
  );
}
