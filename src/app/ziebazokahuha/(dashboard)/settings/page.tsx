import { redirect } from "next/navigation";
import { SettingsEditor } from "@/components/admin/settings-editor";
import { getCurrentAdmin } from "@/lib/auth/session";
import { getAdminSettings } from "@/lib/repositories/admin-repository";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const user = await getCurrentAdmin();
  if (!user || user.role !== "SUPER_ADMIN") {
    redirect("/ziebazokahuha");
  }

  const settings = await getAdminSettings();

  return (
    <div className="mx-auto max-w-5xl">
      <SettingsEditor
        initialSettings={{
          orgName: settings.orgName,
          orgFullName: settings.orgFullName,
          schoolName: settings.schoolName,
          schoolAlias: settings.schoolAlias,
          logoUrl: settings.logoUrl,
          themeColors: settings.themeColors,
          copy: settings.copy,
          contact: settings.contact,
        }}
      />
    </div>
  );
}
