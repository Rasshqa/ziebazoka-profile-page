import { redirect } from "next/navigation";
import { UsersManager } from "@/components/admin/users-manager";
import { getCurrentAdmin } from "@/lib/auth/session";
import { listAdminUsersPaginated } from "@/lib/repositories/admin-repository";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const user = await getCurrentAdmin();
  if (!user || user.role !== "SUPER_ADMIN") {
    redirect("/ziebazokahuha");
  }

  const { items } = await listAdminUsersPaginated(100, 0);

  return (
    <div className="mx-auto max-w-5xl">
      <UsersManager initialUsers={items} currentUserId={user.id} />
    </div>
  );
}
