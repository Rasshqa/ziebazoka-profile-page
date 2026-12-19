import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { adminUsers } from "@/db/schema";
import { hashPassword } from "@/lib/auth/password";
import { requireAdminApi } from "@/lib/auth/session";
import { listAdminUsersPaginated } from "@/lib/repositories/admin-repository";
import { adminUserCreateSchema } from "@/lib/schemas/cms";
import { parsePaginationParams } from "@/lib/services/admin-guards";

export async function GET(request: Request) {
  const auth = await requireAdminApi("SUPER_ADMIN");
  if (!auth.ok) return auth.response;

  const { limit, offset } = parsePaginationParams(request.url);
  const result = await listAdminUsersPaginated(limit, offset);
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

  const parsed = adminUserCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message:
            parsed.error.issues[0]?.message ?? "Data akun admin tidak valid.",
        },
      },
      { status: 400 },
    );
  }

  const db = getDb();
  const normalizedEmail = parsed.data.email.trim().toLowerCase();
  const exists = await db
    .select({ id: adminUsers.id })
    .from(adminUsers)
    .where(eq(adminUsers.email, normalizedEmail))
    .limit(1);

  if (exists.length > 0) {
    return NextResponse.json(
      {
        error: {
          code: "EMAIL_EXISTS",
          message: "Email tersebut sudah terdaftar sebagai admin.",
        },
      },
      { status: 409 },
    );
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const [created] = await db
    .insert(adminUsers)
    .values({
      email: normalizedEmail,
      name: parsed.data.name.trim(),
      passwordHash,
      role: parsed.data.role,
      isActive: true,
    })
    .returning({
      id: adminUsers.id,
      email: adminUsers.email,
      name: adminUsers.name,
      role: adminUsers.role,
      isActive: adminUsers.isActive,
      createdAt: adminUsers.createdAt,
    });

  return NextResponse.json({ data: created }, { status: 201 });
}
