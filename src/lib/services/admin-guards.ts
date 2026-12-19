export type GuardResult =
  | { ok: true }
  | { ok: false; code: string; message: string };

export function assertCanDeletePeriod(
  periodId: string,
  defaultPeriodId: string | null,
  totalPeriods: number,
): GuardResult {
  if (totalPeriods <= 1) {
    return {
      ok: false,
      code: "CANNOT_DELETE_LAST_PERIOD",
      message: "Minimal harus ada satu periode kepengurusan yang tersisa.",
    };
  }

  if (defaultPeriodId && periodId === defaultPeriodId) {
    return {
      ok: false,
      code: "CANNOT_DELETE_DEFAULT_PERIOD",
      message:
        "Periode default aktif tidak dapat dihapus. Jadikan periode lain sebagai default terlebih dahulu.",
    };
  }

  return { ok: true };
}

export function assertCanModifyAdminUser(
  target: { role: "SUPER_ADMIN" | "EDITOR"; isActive: boolean },
  activeSuperAdminCount: number,
  action: {
    deleting?: boolean;
    nextRole?: "SUPER_ADMIN" | "EDITOR";
    nextIsActive?: boolean;
  },
): GuardResult {
  const isTargetActiveSuperAdmin =
    target.role === "SUPER_ADMIN" && target.isActive;

  if (!isTargetActiveSuperAdmin) {
    return { ok: true };
  }

  const willLoseSuperAdmin =
    action.deleting === true ||
    action.nextRole === "EDITOR" ||
    action.nextIsActive === false;

  if (willLoseSuperAdmin && activeSuperAdminCount <= 1) {
    return {
      ok: false,
      code: "LAST_SUPER_ADMIN",
      message:
        "Tidak dapat menghapus atau menonaktifkan Super Admin aktif terakhir.",
    };
  }

  return { ok: true };
}

export function parsePaginationParams(url: string): {
  limit: number;
  offset: number;
} {
  const { searchParams } = new URL(url);
  const rawLimit = Number.parseInt(searchParams.get("limit") ?? "20", 10);
  const rawOffset = Number.parseInt(searchParams.get("offset") ?? "0", 10);

  const limit = Number.isFinite(rawLimit)
    ? Math.min(100, Math.max(1, rawLimit))
    : 20;
  const offset = Number.isFinite(rawOffset) ? Math.max(0, rawOffset) : 0;

  return { limit, offset };
}
