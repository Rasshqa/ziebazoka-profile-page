import type { Metadata } from "next";
import { Inter, Oswald, Plus_Jakarta_Sans } from "next/font/google";
import type { CSSProperties, ReactNode } from "react";
import { PublicChrome } from "@/components/layout/public-chrome";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getPublicSiteData } from "@/lib/services/public-service";
import "./globals.css";

const oswald = Oswald({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-oswald",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getPublicSiteData();
  return {
    title: {
      default: `${settings.orgName} — ${settings.orgFullName}`,
      template: `%s | ${settings.orgName} ${settings.schoolName}`,
    },
    description: settings.copy.hero.description,
  };
}

interface RootLayoutProps {
  children: ReactNode;
}

export default async function RootLayout({ children }: RootLayoutProps) {
  const { settings, periods } = await getPublicSiteData();
  const colors = settings.themeColors;

  const themeStyle = {
    "--color-primary": colors.primary,
    "--color-primary-hover": colors.primaryHover,
    "--color-accent": colors.accent,
    "--color-accent-hover": colors.accentHover,
    "--color-background": colors.background,
    "--color-surface": colors.surface,
    "--color-border": colors.border,
    "--color-text-primary": colors.textPrimary,
    "--color-text-muted": colors.textMuted,
    "--color-text-on-primary": colors.textOnPrimary,
  } as CSSProperties;

  return (
    <html
      lang="id"
      style={themeStyle}
      className={`${oswald.variable} ${plusJakartaSans.variable} ${inter.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-background text-text-primary antialiased">
        <PublicChrome
          header={<SiteHeader settings={settings} periods={periods} />}
          footer={<SiteFooter settings={settings} />}
        >
          {children}
        </PublicChrome>
      </body>
    </html>
  );
}
