import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { getCurrentAdmin } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

interface AdminDashboardLayoutProps {
  children: ReactNode;
}

export default async function AdminDashboardLayout({
  children,
}: AdminDashboardLayoutProps) {
  const user = await getCurrentAdmin();
  if (!user) {
    redirect("/ziebazokahuha/login");
  }

  return <AdminShell user={user}>{children}</AdminShell>;
}
