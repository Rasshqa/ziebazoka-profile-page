import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/session";
import {
  getPeriodByIdWithDetails,
  replacePeriodSectionContent,
} from "@/lib/repositories/admin-repository";
import { periodContentUpdateSchema } from "@/lib/schemas/cms";
import { invalidatePublicCache } from "@/lib/services/public-service";

const uuidSchema = z.string().uuid();

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PUT(request: Request, context: RouteContext) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json(
      { error: { code: "INVALID_ID", message: "ID periode tidak valid." } },
      { status: 400 },
    );
  }

  const existing = await getPeriodByIdWithDetails(id);
  if (!existing) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "Periode tidak ditemukan." } },
      { status: 404 },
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

  const parsed = periodContentUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message:
            parsed.error.issues[0]?.message ?? "Data konten periode tidak valid.",
        },
      },
      { status: 400 },
    );
  }

  await replacePeriodSectionContent(id, parsed.data);
  invalidatePublicCache();

  const updated = await getPeriodByIdWithDetails(id);
  return NextResponse.json({ data: updated });
}
