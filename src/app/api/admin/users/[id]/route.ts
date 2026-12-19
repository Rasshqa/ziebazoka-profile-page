import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { adminUsers } from "@/db/schema";
import { hashPassword } from "@/lib/auth/password";
import { requireAdminApi } from "@/lib/auth/session";
import { countActiveSuperAdmins } from "@/lib/repositories/admin-repository";
import { adminUserUpdateSchema } from "@/lib/schemas/cms";
import { assertCanModifyAdminUser } from "@/lib/services/admin-guards";

const uuidSchema = z.string().uuid();

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAdminApi("SUPER_ADMIN");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json(
      { error: { code: "INVALID_ID", message: "ID user tidak valid." } },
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

  const parsed = adminUserUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message:
            parsed.error.issues[0]?.message ?? "Pembaruan akun tidak valid.",
        },
      },
      { status: 400 },
    );
  }

  const db = getDb();
  const existingRows = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.id, id))
    .limit(1);
  const target = existingRows[0];
  if (!target) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "Akun admin tidak ditemukan." } },
      { status: 404 },
    );
  }

  const activeSuperCount = await countActiveSuperAdmins();
  const guard = assertCanModifyAdminUser(
    { role: target.role, isActive: target.isActive },
    activeSuperCount,
    {
      nextRole: parsed.data.role,
      nextIsActive: parsed.data.isActive,
    },
  );
  if (!guard.ok) {
    return NextResponse.json(
      { error: { code: guard.code, message: guard.message } },
      { status: 400 },
    );
  }

  const passwordHash = parsed.data.password
    ? await hashPassword(parsed.data.password)
    : undefined;

  const [updated] = await db
    .update(adminUsers)
    .set({
      ...(parsed.data.name !== undefined
        ? { name: parsed.data.name.trim() }
        : {}),
      ...(parsed.data.role !== undefined ? { role: parsed.data.role } : {}),
      ...(parsed.data.isActive !== undefined
        ? { isActive: parsed.data.isActive }
        : {}),
      ...(passwordHash ? { passwordHash } : {}),
    })
    .where(eq(adminUsers.id, id))
    .returning({
      id: adminUsers.id,
      email: adminUsers.email,
      name: adminUsers.name,
      role: adminUsers.role,
      isActive: adminUsers.isActive,
      createdAt: adminUsers.createdAt,
    });

  return NextResponse.json({ data: updated });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireAdminApi("SUPER_ADMIN");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json(
      { error: { code: "INVALID_ID", message: "ID user tidak valid." } },
      { status: 400 },
    );
  }

  const db = getDb();
  const existingRows = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.id, id))
    .limit(1);
  const target = existingRows[0];
  if (!target) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "Akun admin tidak ditemukan." } },
      { status: 404 },
    );
  }

  const activeSuperCount = await countActiveSuperAdmins();
  const guard = assertCanModifyAdminUser(
    { role: target.role, isActive: target.isActive },
    activeSuperCount,
    { deleting: true },
  );
  if (!guard.ok) {
    return NextResponse.json(
      { error: { code: guard.code, message: guard.message } },
      { status: 400 },
    );
  }

  await db.delete(adminUsers).where(eq(adminUsers.id, id));
  return NextResponse.json({ data: { id } });
}
