import { describe, expect, it } from "vitest";
import {
  generateSessionToken,
  hashPassword,
  hashSessionToken,
  verifyPassword,
} from "@/lib/auth/password";
import {
  checkLoginRateLimit,
  clearLoginFailures,
  recordLoginFailure,
} from "@/lib/auth/rate-limit";
import { authorizeAdminRole } from "@/lib/auth/session";

describe("auth & security primitives", () => {
  it("melakukan hash bcrypt cost 12 dan memverifikasi password dengan benar", async () => {
    const hash = await hashPassword("RahasiaZiebazoka2026!");
    expect(hash.startsWith("$2b$12$") || hash.startsWith("$2a$12$")).toBe(true);
    expect(await verifyPassword("RahasiaZiebazoka2026!", hash)).toBe(true);
    expect(await verifyPassword("PasswordSalah", hash)).toBe(false);
  });

  it("menghasilkan session token acak dan hash SHA-256 yang berbeda dari token mentah", () => {
    const token = generateSessionToken();
    const hashed = hashSessionToken(token);
    expect(token.length).toBeGreaterThanOrEqual(32);
    expect(hashed).toHaveLength(64);
    expect(hashed).not.toBe(token);
    expect(hashSessionToken(token)).toBe(hashed);
  });

  it("memblokir login setelah 5 kegagalan dan mereset setelah berhasil", () => {
    const key = "127.0.0.1:test@ziebazoka.sch.id";
    const start = 1_700_000_000_000;
    clearLoginFailures(key);

    for (let i = 0; i < 5; i += 1) {
      expect(checkLoginRateLimit(key, start + i * 1000).allowed).toBe(true);
      recordLoginFailure(key, start + i * 1000);
    }

    const blocked = checkLoginRateLimit(key, start + 10_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

    clearLoginFailures(key);
    expect(checkLoginRateLimit(key, start + 11_000).allowed).toBe(true);
  });

  it("menegakkan RBAC: menolak unauthenticated (401) dan EDITOR pada rute SUPER_ADMIN (403)", () => {
    const unauth = authorizeAdminRole(null);
    expect(unauth.ok).toBe(false);
    if (!unauth.ok) expect(unauth.status).toBe(401);

    const editor = {
      id: "u1",
      email: "editor@ziebazoka.sch.id",
      name: "Editor",
      role: "EDITOR" as const,
    };
    const forbidden = authorizeAdminRole(editor, "SUPER_ADMIN");
    expect(forbidden.ok).toBe(false);
    if (!forbidden.ok) expect(forbidden.status).toBe(403);

    const allowedEditor = authorizeAdminRole(editor);
    expect(allowedEditor.ok).toBe(true);

    const superAdmin = { ...editor, role: "SUPER_ADMIN" as const };
    const allowedSuper = authorizeAdminRole(superAdmin, "SUPER_ADMIN");
    expect(allowedSuper.ok).toBe(true);
  });
});
