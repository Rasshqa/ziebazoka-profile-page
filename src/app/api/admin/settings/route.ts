import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/session";
import {
  getAdminSettings,
  updateAdminSettings,
} from "@/lib/repositories/admin-repository";
import { siteSettingsUpdateSchema } from "@/lib/schemas/cms";
import { invalidatePublicCache } from "@/lib/services/public-service";

export async function GET() {
  const auth = await requireAdminApi("SUPER_ADMIN");
  if (!auth.ok) return auth.response;

  const settings = await getAdminSettings();
  return NextResponse.json({ data: settings });
}

export async function PUT(request: Request) {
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

  const parsed = siteSettingsUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message:
            parsed.error.issues[0]?.message ??
            "Data pengaturan situs tidak valid.",
        },
      },
      { status: 400 },
    );
  }

  const updated = await updateAdminSettings(parsed.data);
  invalidatePublicCache();
  return NextResponse.json({ data: updated });
}
