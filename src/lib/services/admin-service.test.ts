import { describe, expect, it } from "vitest";
import {
  assertCanDeletePeriod,
  assertCanModifyAdminUser,
  parsePaginationParams,
} from "@/lib/services/admin-guards";
import { validateUploadFile } from "@/lib/services/upload-service";

describe("admin-guards & upload validation", () => {
  it("menolak penghapusan periode terakhir atau periode default aktif", () => {
    const lastPeriod = assertCanDeletePeriod("p1", "p1", 1);
    expect(lastPeriod.ok).toBe(false);
    if (!lastPeriod.ok) expect(lastPeriod.code).toBe("CANNOT_DELETE_LAST_PERIOD");

    const defaultPeriod = assertCanDeletePeriod("p1", "p1", 2);
    expect(defaultPeriod.ok).toBe(false);
    if (!defaultPeriod.ok)
      expect(defaultPeriod.code).toBe("CANNOT_DELETE_DEFAULT_PERIOD");

    expect(assertCanDeletePeriod("p2", "p1", 2).ok).toBe(true);
  });

  it("menolak menghapus atau menonaktifkan SUPER_ADMIN aktif terakhir", () => {
    const superAdmin = { role: "SUPER_ADMIN" as const, isActive: true };

    const delLast = assertCanModifyAdminUser(superAdmin, 1, { deleting: true });
    expect(delLast.ok).toBe(false);
    if (!delLast.ok) expect(delLast.code).toBe("LAST_SUPER_ADMIN");

    const demoteLast = assertCanModifyAdminUser(superAdmin, 1, {
      nextRole: "EDITOR",
    });
    expect(demoteLast.ok).toBe(false);

    const deactivateLast = assertCanModifyAdminUser(superAdmin, 1, {
      nextIsActive: false,
    });
    expect(deactivateLast.ok).toBe(false);

    expect(
      assertCanModifyAdminUser(superAdmin, 2, { nextIsActive: false }).ok,
    ).toBe(true);
  });

  it("memvalidasi tipe MIME dan batas ukuran 4 MB untuk file upload", () => {
    expect(
      validateUploadFile({ type: "image/webp", size: 1024 * 500 }).ok,
    ).toBe(true);

    const invalidMime = validateUploadFile({
      type: "application/pdf",
      size: 1024,
    });
    expect(invalidMime.ok).toBe(false);
    if (!invalidMime.ok) expect(invalidMime.code).toBe("INVALID_FILE_TYPE");

    const tooLarge = validateUploadFile({
      type: "image/jpeg",
      size: 5 * 1024 * 1024,
    });
    expect(tooLarge.ok).toBe(false);
    if (!tooLarge.ok) expect(tooLarge.code).toBe("FILE_TOO_LARGE");
  });

  it("membatasi parameter pagination maksimal 100 item", () => {
    expect(parsePaginationParams("http://localhost/api?limit=500&offset=-5")).toEqual({
      limit: 100,
      offset: 0,
    });
    expect(parsePaginationParams("http://localhost/api")).toEqual({
      limit: 20,
      offset: 0,
    });
  });
});
