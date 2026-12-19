"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

interface PublicChromeProps {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}

export function PublicChrome({ header, footer, children }: PublicChromeProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/ziebazokahuha");

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-text-on-primary focus:outline-none focus:ring-2 focus:ring-accent"
      >
        Langsung ke konten utama
      </a>
      {header}
      <main id="main-content" className="flex-1">
        {children}
      </main>
      {footer}
    </>
  );
}
