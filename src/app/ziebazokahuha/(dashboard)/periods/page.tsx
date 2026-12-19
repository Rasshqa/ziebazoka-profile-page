import { getCurrentAdmin } from "@/lib/auth/session";
import { listPeriodsPaginated } from "@/lib/repositories/admin-repository";
import { PeriodsManager } from "@/components/admin/periods-manager";

export const dynamic = "force-dynamic";

export default async function AdminPeriodsPage() {
  const user = await getCurrentAdmin();
  const { items, defaultPeriodId } = await listPeriodsPaginated(100, 0);

  return (
    <div className="mx-auto max-w-5xl">
      <PeriodsManager
        initialPeriods={items}
        initialDefaultPeriodId={defaultPeriodId}
        isSuperAdmin={user?.role === "SUPER_ADMIN"}
      />
    </div>
  );
}
