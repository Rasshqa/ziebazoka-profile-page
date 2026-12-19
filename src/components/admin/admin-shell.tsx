"use client";

import {
  CalendarRange,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Palette,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import type { AdminSessionUser } from "@/lib/auth/session";
import { FIXED_LOGOS } from "@/lib/defaults/site-defaults";

interface AdminShellProps {
  user: AdminSessionUser;
  children: ReactNode;
}

export function AdminShell({ user, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const isSuperAdmin = user.role === "SUPER_ADMIN";

  const navItems = [
    {
      href: "/ziebazokahuha",
      label: "Dashboard",
      icon: LayoutDashboard,
      visible: true,
    },
    {
      href: "/ziebazokahuha/periods",
      label: "Periode Kepengurusan",
      icon: CalendarRange,
      visible: true,
    },
    {
      href: "/ziebazokahuha/settings",
      label: "Tampilan & Teks Situs",
      icon: Palette,
      visible: isSuperAdmin,
    },
    {
      href: "/ziebazokahuha/users",
      label: "Akun Admin",
      icon: Users,
      visible: isSuperAdmin,
    },
  ].filter((item) => item.visible);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
      router.push("/ziebazokahuha/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-surface lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full shrink-0 border-b border-border bg-primary text-text-on-primary lg:w-64 lg:border-b-0 lg:border-r">
        <div className="flex h-16 items-center gap-3 border-b border-white/10 px-5">
          <div className="rounded-lg bg-background p-1">
            <Image
              src={FIXED_LOGOS.ziebazoka}
              alt="Logo ZIEBAZOKA"
              width={28}
              height={28}
              className="h-7 w-auto"
            />
          </div>
          <div className="min-w-0">
            <p className="truncate font-heading text-sm font-extrabold">
              Admin ZIEBAZOKA
            </p>
            <p className="truncate text-[11px] text-slate-300">
              {isSuperAdmin ? "Super Admin" : "Editor Konten"}
            </p>
          </div>
        </div>

        <nav aria-label="Navigasi panel admin" className="p-3">
          <ul className="flex gap-1 overflow-x-auto lg:flex-col">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/ziebazokahuha"
                  ? pathname === "/ziebazokahuha"
                  : pathname.startsWith(item.href);

              return (
                <li key={item.href} className="shrink-0">
                  <Link
                    href={item.href}
                    className={`flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-white/15 text-white"
                        : "text-slate-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mt-auto border-t border-white/10 p-4">
          <div className="mb-3 rounded-lg bg-white/5 px-3 py-2.5">
            <p className="truncate text-xs font-semibold text-white">
              {user.name}
            </p>
            <p className="truncate text-[11px] text-slate-300">{user.email}</p>
          </div>

          <div className="flex flex-col gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              Lihat Website
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/10 disabled:opacity-60"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              {loggingOut ? "Keluar..." : "Keluar"}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 p-5 sm:p-8">{children}</main>
    </div>
  );
}
