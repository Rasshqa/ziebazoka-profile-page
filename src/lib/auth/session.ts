import { and, eq, gt } from "drizzle-orm";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/db";
import { adminSessions, adminUsers } from "@/db/schema";
import { generateSessionToken, hashSessionToken } from "@/lib/auth/password";

export const SESSION_COOKIE_NAME = "ziebazoka_admin_session";
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

export type AdminRole = "SUPER_ADMIN" | "EDITOR";

export interface AdminSessionUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
}

export type RoleAuthorizationResult =
  | { ok: true; user: AdminSessionUser }
  | { ok: false; status: 401 | 403; code: string; message: string };

export function authorizeAdminRole(
  user: AdminSessionUser | null,
  requiredRole?: AdminRole,
): RoleAuthorizationResult {
  if (!user) {
    return {
      ok: false,
      status: 401,
      code: "UNAUTHORIZED",
      message: "Silakan masuk ke panel admin terlebih dahulu.",
    };
  }

  if (requiredRole === "SUPER_ADMIN" && user.role !== "SUPER_ADMIN") {
    return {
      ok: false,
      status: 403,
      code: "FORBIDDEN",
      message: "Akses ditolak. Fitur ini khusus Super Admin.",
    };
  }

  return { ok: true, user };
}

export async function createAdminSession(userId: string): Promise<{
  token: string;
  expiresAt: Date;
}> {
  const db = getDb();
  const token = generateSessionToken();
  const tokenHash = hashSessionToken(token);
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  await db.insert(adminSessions).values({
    userId,
    tokenHash,
    expiresAt,
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });

  return { token, expiresAt };
}

export async function getCurrentAdmin(): Promise<AdminSessionUser | null> {
  if (!isDatabaseConfigured()) {
    return null;
  }

  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) {
    return null;
  }

  const tokenHash = hashSessionToken(rawToken);
  const db = getDb();
  const now = new Date();

  const rows = await db
    .select({
      id: adminUsers.id,
      email: adminUsers.email,
      name: adminUsers.name,
      role: adminUsers.role,
      isActive: adminUsers.isActive,
    })
    .from(adminSessions)
    .innerJoin(adminUsers, eq(adminSessions.userId, adminUsers.id))
    .where(
      and(
        eq(adminSessions.tokenHash, tokenHash),
        gt(adminSessions.expiresAt, now),
      ),
    )
    .limit(1);

  const match = rows[0];
  if (!match || !match.isActive) {
    return null;
  }

  return {
    id: match.id,
    email: match.email,
    name: match.name,
    role: match.role,
  };
}

export async function destroyCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (rawToken && isDatabaseConfigured()) {
    const db = getDb();
    await db
      .delete(adminSessions)
      .where(eq(adminSessions.tokenHash, hashSessionToken(rawToken)));
  }

  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function requireAdminApi(requiredRole?: AdminRole): Promise<
  | { ok: true; user: AdminSessionUser }
  | { ok: false; response: NextResponse }
> {
  if (!isDatabaseConfigured()) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: {
            code: "DATABASE_NOT_CONFIGURED",
            message:
              "Database Neon belum dikonfigurasi. Lengkapi DATABASE_URL di .env terlebih dahulu.",
          },
        },
        { status: 503 },
      ),
    };
  }

  const currentUser = await getCurrentAdmin();
  const auth = authorizeAdminRole(currentUser, requiredRole);
  if (!auth.ok) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: { code: auth.code, message: auth.message } },
        { status: auth.status },
      ),
    };
  }

  return { ok: true, user: auth.user };
}
