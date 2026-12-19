"use client";

import { Loader2, Lock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FIXED_LOGOS } from "@/lib/defaults/site-defaults";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const json = (await response.json()) as {
        error?: { message: string };
      };

      if (!response.ok) {
        setError(json.error?.message ?? "Gagal masuk ke panel admin.");
        return;
      }

      router.push("/ziebazokahuha");
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface px-4 py-12">
      <div className="w-full max-w-md rounded-xl border border-border bg-background p-8 shadow-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <Image
            src={FIXED_LOGOS.ziebazoka}
            alt="Logo ZIEBAZOKA"
            width={64}
            height={64}
            priority
            className="mb-3 h-16 w-auto"
          />
          <h1 className="text-2xl font-extrabold text-primary">
            Panel Admin ZIEBAZOKA
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Masuk untuk mengelola kepengurusan, tampilan, dan konten website.
          </p>
        </div>

        {error ? (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-error/25 bg-error/5 px-4 py-3 text-sm font-medium text-error"
          >
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-text-muted"
            >
              Email Pengurus
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@ziebazoka.sch.id"
              className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-primary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-text-muted"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password"
              className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-primary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-text-on-primary transition-colors hover:bg-primary-hover disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Lock className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{loading ? "Memverifikasi..." : "Masuk ke Panel Admin"}</span>
          </button>
        </form>

        <div className="mt-6 border-t border-border pt-4 text-center">
          <Link
            href="/"
            className="text-xs font-semibold text-text-muted hover:text-primary"
          >
            &larr; Kembali ke Website Utama
          </Link>
        </div>
      </div>
    </div>
  );
}
