import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/session";
import {
  createPeriodWithOptionalClone,
  listPeriodsPaginated,
} from "@/lib/repositories/admin-repository";
import { periodCreateSchema } from "@/lib/schemas/cms";
import { parsePaginationParams } from "@/lib/services/admin-guards";
import { invalidatePublicCache } from "@/lib/services/public-service";

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { limit, offset } = parsePaginationParams(request.url);
  const result = await listPeriodsPaginated(limit, offset);
  return NextResponse.json({ data: result });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi("SUPER_ADMIN");
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: { code: "INVALID_JSON", message: "Format JSON tidak valid." } },
      { status: 400 },
    );
  }

  const parsed = periodCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message:
            parsed.error.issues[0]?.message ?? "Data periode baru tidak valid.",
        },
      },
      { status: 400 },
    );
  }

  const created = await createPeriodWithOptionalClone(parsed.data);
  if (!created.ok) {
    return NextResponse.json(
      { error: { code: created.code, message: created.message } },
      { status: 409 },
    );
  }

  invalidatePublicCache();
  return NextResponse.json({ data: created.data }, { status: 201 });
}
