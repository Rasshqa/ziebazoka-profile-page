import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/session";
import { setDefaultPeriod } from "@/lib/repositories/admin-repository";
import { invalidatePublicCache } from "@/lib/services/public-service";

const uuidSchema = z.string().uuid();

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(_request: Request, context: RouteContext) {
  const auth = await requireAdminApi("SUPER_ADMIN");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json(
      { error: { code: "INVALID_ID", message: "ID periode tidak valid." } },
      { status: 400 },
    );
  }

  const updated = await setDefaultPeriod(id);
  if (!updated) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "Periode tidak ditemukan." } },
      { status: 404 },
    );
  }

  invalidatePublicCache();
  return NextResponse.json({ data: { defaultPeriodId: updated.defaultPeriodId } });
}
