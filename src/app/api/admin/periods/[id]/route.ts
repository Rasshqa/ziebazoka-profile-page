import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/session";
import {
  deletePeriodById,
  getPeriodByIdWithDetails,
  listPeriodsPaginated,
  updatePeriodMeta,
} from "@/lib/repositories/admin-repository";
import { periodUpdateSchema } from "@/lib/schemas/cms";
import { assertCanDeletePeriod } from "@/lib/services/admin-guards";
import { invalidatePublicCache } from "@/lib/services/public-service";

const uuidSchema = z.string().uuid();

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json(
      { error: { code: "INVALID_ID", message: "ID periode tidak valid." } },
      { status: 400 },
    );
  }

  const period = await getPeriodByIdWithDetails(id);
  if (!period) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "Periode tidak ditemukan." } },
      { status: 404 },
    );
  }

  return NextResponse.json({ data: period });
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json(
      { error: { code: "INVALID_ID", message: "ID periode tidak valid." } },
      { status: 400 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: { code: "INVALID_JSON", message: "Format JSON tidak valid." } },
      { status: 400 },
    );
  }

  const parsed = periodUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message:
            parsed.error.issues[0]?.message ?? "Pembaruan periode tidak valid.",
        },
      },
      { status: 400 },
    );
  }

  const updated = await updatePeriodMeta(id, parsed.data);
  if (!updated) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "Periode tidak ditemukan." } },
      { status: 404 },
    );
  }

  invalidatePublicCache();
  return NextResponse.json({ data: updated });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireAdminApi("SUPER_ADMIN");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json(
      { error: { code: "INVALID_ID", message: "ID periode tidak valid." } },
      { status: 400 },
    );
  }

  const { total, defaultPeriodId } = await listPeriodsPaginated(100, 0);
  const guard = assertCanDeletePeriod(id, defaultPeriodId, total);
  if (!guard.ok) {
    return NextResponse.json(
      { error: { code: guard.code, message: guard.message } },
      { status: 400 },
    );
  }

  const deleted = await deletePeriodById(id);
  if (!deleted) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "Periode tidak ditemukan." } },
      { status: 404 },
    );
  }

  invalidatePublicCache();
  return NextResponse.json({ data: deleted });
}
