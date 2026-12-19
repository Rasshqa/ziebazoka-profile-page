"use client";

import { Loader2, Plus, Shield, Trash2, UserCheck, UserX } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface AdminUserItem {
  id: string;
  email: string;
  name: string;
  role: "SUPER_ADMIN" | "EDITOR";
  isActive: boolean;
}

interface UsersManagerProps {
  initialUsers: AdminUserItem[];
  currentUserId: string;
}

export function UsersManager({
  initialUsers,
  currentUserId,
}: UsersManagerProps) {
  const router = useRouter();
  const [users, setUsers] = useState<AdminUserItem[]>(initialUsers);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"SUPER_ADMIN" | "EDITOR">("EDITOR");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
      const json = (await response.json()) as {
        data?: AdminUserItem;
        error?: { message: string };
      };
      if (!response.ok || !json.data) {
        setFeedback({
          type: "error",
          text: json.error?.message ?? "Gagal menambahkan akun admin.",
        });
        return;
      }

      setUsers((prev) => [...prev, json.data as AdminUserItem]);
      setName("");
      setEmail("");
      setPassword("");
      setRole("EDITOR");
      setFeedback({
        type: "success",
        text: `Akun ${json.data.name} berhasil ditambahkan.`,
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function toggleActive(user: AdminUserItem) {
    setFeedback(null);
    const response = await fetch(`/api/admin/users/${user.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !user.isActive }),
    });
    const json = (await response.json()) as {
      data?: AdminUserItem;
      error?: { message: string };
    };
    if (!response.ok || !json.data) {
      setFeedback({
        type: "error",
        text: json.error?.message ?? "Gagal memperbarui status akun.",
      });
      return;
    }

    setUsers((prev) =>
      prev.map((u) => (u.id === user.id ? (json.data as AdminUserItem) : u)),
    );
    setFeedback({
      type: "success",
      text: `Status akun ${user.name} berhasil diperbarui.`,
    });
    router.refresh();
  }

  async function handleDelete(user: AdminUserItem) {
    if (!window.confirm(`Hapus permanen akun ${user.name} (${user.email})?`)) {
      return;
    }
    setFeedback(null);
    const response = await fetch(`/api/admin/users/${user.id}`, {
      method: "DELETE",
    });
    const json = (await response.json()) as { error?: { message: string } };
    if (!response.ok) {
      setFeedback({
        type: "error",
        text: json.error?.message ?? "Gagal menghapus akun.",
      });
      return;
    }
    setUsers((prev) => prev.filter((u) => u.id !== user.id));
    setFeedback({ type: "success", text: `Akun ${user.name} telah dihapus.` });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">
          Serah Terima Lintas Generasi
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-primary">
          Manajemen Akun Admin
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Tambahkan akun untuk pengurus generasi baru dan nonaktifkan akun
          pengurus periode sebelumnya dengan aman.
        </p>
      </div>

      {feedback ? (
        <div
          role="status"
          className={`rounded-lg border px-4 py-3 text-sm font-medium ${
            feedback.type === "success"
              ? "border-success/30 bg-success/10 text-success"
              : "border-error/30 bg-error/10 text-error"
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      {/* Form Tambah Admin */}
      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-xl border border-border bg-background p-6"
      >
        <h2 className="text-base font-bold text-primary">
          Tambah Akun Pengurus Baru
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama Lengkap"
            className="rounded-lg border border-border px-3 py-2 text-sm text-primary"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="email@ziebazoka.sch.id"
            className="rounded-lg border border-border px-3 py-2 text-sm text-primary"
          />
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (min 8 karakter)"
            className="rounded-lg border border-border px-3 py-2 text-sm text-primary"
          />
          <select
            value={role}
            onChange={(e) =>
              setRole(e.target.value as "SUPER_ADMIN" | "EDITOR")
            }
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-primary"
          >
            <option value="EDITOR">Editor Konten</option>
            <option value="SUPER_ADMIN">Super Admin</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-text-on-primary hover:bg-primary-hover disabled:opacity-60"
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Plus className="h-4 w-4" aria-hidden="true" />
          )}
          Tambahkan Akun
        </button>
      </form>

      {/* Daftar Admin */}
      <div className="space-y-3">
        {users.map((user) => (
          <article
            key={user.id}
            className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-background p-5 sm:flex-row sm:items-center"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-primary">
                  {user.name}
                </h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-0.5 text-xs font-semibold text-primary">
                  <Shield className="h-3 w-3 text-accent" aria-hidden="true" />
                  {user.role === "SUPER_ADMIN" ? "Super Admin" : "Editor"}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    user.isActive
                      ? "bg-success/10 text-success"
                      : "bg-error/10 text-error"
                  }`}
                >
                  {user.isActive ? "Aktif" : "Nonaktif"}
                </span>
                {user.id === currentUserId ? (
                  <span className="text-xs font-medium text-text-muted">
                    (Anda)
                  </span>
                ) : null}
              </div>
              <p className="mt-0.5 text-xs text-text-muted">{user.email}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => toggleActive(user)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-primary hover:bg-border/40"
              >
                {user.isActive ? (
                  <>
                    <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                    Nonaktifkan
                  </>
                ) : (
                  <>
                    <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Aktifkan
                  </>
                )}
              </button>

              {user.id !== currentUserId ? (
                <button
                  type="button"
                  onClick={() => handleDelete(user)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-error/25 px-3 py-1.5 text-xs font-semibold text-error hover:bg-error/5"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Hapus
                </button>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
