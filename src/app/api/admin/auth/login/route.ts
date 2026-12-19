import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/db";
import { adminUsers } from "@/db/schema";
import { verifyPassword } from "@/lib/auth/password";
import {
  checkLoginRateLimit,
  clearLoginFailures,
  recordLoginFailure,
} from "@/lib/auth/rate-limit";
import { createAdminSession } from "@/lib/auth/session";
import { loginInputSchema } from "@/lib/schemas/cms";

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error: {
          code: "DATABASE_NOT_CONFIGURED",
          message:
            "Database Neon belum dikonfigurasi. Isi DATABASE_URL dan jalankan npm run db:seed terlebih dahulu.",
        },
      },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "INVALID_JSON",
          message: "Format permintaan tidak valid.",
        },
      },
      { status: 400 },
    );
  }

  const parsed = loginInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "Email dan password wajib diisi dengan format yang benar.",
        },
      },
      { status: 400 },
    );
  }

  const email = parsed.data.email.trim().toLowerCase();
  const forwardedFor = request.headers.get("x-forwarded-for") ?? "local";
  const clientIp = forwardedFor.split(",")[0]?.trim() || "local";
  const rateKey = `${clientIp}:${email}`;

  const rateCheck = checkLoginRateLimit(rateKey);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      {
        error: {
          code: "RATE_LIMITED",
          message: `Terlalu banyak percobaan login gagal. Coba lagi dalam ${Math.ceil(rateCheck.retryAfterSeconds / 60)} menit.`,
        },
      },
      { status: 429 },
    );
  }

  const db = getDb();
  const rows = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.email, email))
    .limit(1);

  const user = rows[0];
  if (!user || !user.isActive) {
    recordLoginFailure(rateKey);
    return NextResponse.json(
      {
        error: {
          code: "INVALID_CREDENTIALS",
          message: "Email atau password salah.",
        },
      },
      { status: 401 },
    );
  }

  const passwordValid = await verifyPassword(
    parsed.data.password,
    user.passwordHash,
  );
  if (!passwordValid) {
    recordLoginFailure(rateKey);
    return NextResponse.json(
      {
        error: {
          code: "INVALID_CREDENTIALS",
          message: "Email atau password salah.",
        },
      },
      { status: 401 },
    );
  }

  clearLoginFailures(rateKey);
  await createAdminSession(user.id);

  return NextResponse.json({
    data: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
  });
}
