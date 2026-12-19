"use client";

import {
  CheckCircle2,
  Copy,
  Edit3,
  Loader2,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface PeriodItem {
  id: string;
  slug: string;
  label: string;
  cabinetName: string | null;
  heroImageUrl: string | null;
}

interface PeriodsManagerProps {
  initialPeriods: PeriodItem[];
  initialDefaultPeriodId: string | null;
  isSuperAdmin: boolean;
}

export function PeriodsManager({
  initialPeriods,
  initialDefaultPeriodId,
  isSuperAdmin,
}: PeriodsManagerProps) {
  const router = useRouter();
  const [periods, setPeriods] = useState<PeriodItem[]>(initialPeriods);
  const [defaultPeriodId, setDefaultPeriodId] = useState<string | null>(
    initialDefaultPeriodId,
  );
  const [showCreate, setShowCreate] = useState(false);
  const [label, setLabel] = useState("");
  const [slug, setSlug] = useState("");
  const [cabinetName, setCabinetName] = useState("");
  const [cloneFromPeriodId, setCloneFromPeriodId] = useState<string>(
    initialPeriods[0]?.id ?? "",
  );
  const [setAsDefault, setSetAsDefault] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function handleLabelChange(nextLabel: string) {
    setLabel(nextLabel);
    const autoSlug = nextLabel
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    setSlug(autoSlug);
  }

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault();
    setMessage(null);
    setBusyId("create");

    try {
      const response = await fetch("/api/admin/periods", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: label.trim(),
          slug: slug.trim(),
          cabinetName: cabinetName.trim() || null,
          cloneFromPeriodId: cloneFromPeriodId || null,
          setAsDefault,
        }),
      });
      const json = (await response.json()) as {
        data?: PeriodItem;
        error?: { message: string };
      };
      if (!response.ok || !json.data) {
        setMessage({
          type: "error",
          text: json.error?.message ?? "Gagal membuat periode baru.",
        });
        return;
      }

      setPeriods((prev) => [...prev, json.data as PeriodItem]);
      if (setAsDefault) {
        setDefaultPeriodId(json.data.id);
      }
      setLabel("");
      setSlug("");
      setCabinetName("");
      setSetAsDefault(false);
      setShowCreate(false);
      setMessage({
        type: "success",
        text: `Periode ${json.data.label} berhasil dibuat dan langsung tersedia di dropdown website.`,
      });
      router.refresh();
    } catch {
      setMessage({ type: "error", text: "Terjadi kesalahan jaringan." });
    } finally {
      setBusyId(null);
    }
  }

  async function handleSetDefault(periodId: string) {
    setMessage(null);
    setBusyId(`default-${periodId}`);
    try {
      const response = await fetch(`/api/admin/periods/${periodId}/default`, {
        method: "POST",
      });
      const json = (await response.json()) as {
        error?: { message: string };
      };
      if (!response.ok) {
        setMessage({
          type: "error",
          text: json.error?.message ?? "Gagal mengubah periode default.",
        });
        return;
      }

      setDefaultPeriodId(periodId);
      setMessage({
        type: "success",
        text: "Periode default berhasil diperbarui.",
      });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(period: PeriodItem) {
    const confirmed = window.confirm(
      `Hapus periode ${period.label} beserta seluruh data pengurus, proker, dan galerinya?`,
    );
    if (!confirmed) return;

    setMessage(null);
    setBusyId(`delete-${period.id}`);
    try {
      const response = await fetch(`/api/admin/periods/${period.id}`, {
        method: "DELETE",
      });
      const json = (await response.json()) as {
        error?: { message: string };
      };
      if (!response.ok) {
        setMessage({
          type: "error",
          text: json.error?.message ?? "Gagal menghapus periode.",
        });
        return;
      }

      setPeriods((prev) => prev.filter((item) => item.id !== period.id));
      setMessage({
        type: "success",
        text: `Periode ${period.label} berhasil dihapus.`,
      });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">
            Multi-Generasi
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-primary">
            Periode Kepengurusan
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Kelola seluruh angkatan kepengurusan, salin kerangka struktur untuk
            generasi baru, dan pilih periode default yang tampil pertama.
          </p>
        </div>

        {isSuperAdmin ? (
          <button
            type="button"
            onClick={() => setShowCreate((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-text-on-primary transition-colors hover:bg-primary-hover"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Buat Periode Baru
          </button>
        ) : null}
      </div>

      {message ? (
        <div
          role="status"
          className={`rounded-lg border px-4 py-3 text-sm font-medium ${
            message.type === "success"
              ? "border-success/30 bg-success/10 text-success"
              : "border-error/30 bg-error/10 text-error"
          }`}
        >
          {message.text}
        </div>
      ) : null}

      {showCreate && isSuperAdmin ? (
        <form
          onSubmit={handleCreate}
          className="space-y-4 rounded-xl border border-border bg-background p-6"
        >
          <h2 className="text-base font-bold text-primary">
            Tambah Periode Kepengurusan Baru
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-muted">
                Label Periode (contoh: 2027/2028)
              </label>
              <input
                type="text"
                required
                value={label}
                onChange={(e) => handleLabelChange(e.target.value)}
                placeholder="2027/2028"
                className="w-full rounded-lg border border-border px-3 py-2 text-sm text-primary"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-text-muted">
                Slug URL (otomatis)
              </label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="2027-2028"
                className="w-full rounded-lg border border-border px-3 py-2 text-sm text-primary"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-text-muted">
                Nama Kabinet / Angkatan (opsional)
              </label>
              <input
                type="text"
                value={cabinetName}
                onChange={(e) => setCabinetName(e.target.value)}
                placeholder="ZIEBAZOKA"
                className="w-full rounded-lg border border-border px-3 py-2 text-sm text-primary"
              />
            </div>
          </div>

          <div className="rounded-lg border border-border bg-surface/60 p-4">
            <label className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-primary">
              <Copy className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              Salin Kerangka Struktur (Komisi MPK &amp; Seksi Bidang OSIS)
            </label>
            <select
              value={cloneFromPeriodId}
              onChange={(e) => setCloneFromPeriodId(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-primary sm:max-w-md"
            >
              <option value="">Jangan salin (mulai kosong)</option>
              {periods.map((p) => (
                <option key={p.id} value={p.id}>
                  Salin kerangka dari {p.label}
                  {p.cabinetName ? ` — ${p.cabinetName}` : ""}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-text-muted">
              Hanya menyalin daftar Komisi MPK, 10 Seksi Bidang OSIS, dan relasi
              pengawasannya tanpa menyalin nama pengurus angkatan lama.
            </p>
          </div>

          <label className="flex items-center gap-2 text-sm font-medium text-primary">
            <input
              type="checkbox"
              checked={setAsDefault}
              onChange={(e) => setSetAsDefault(e.target.checked)}
              className="h-4 w-4 rounded border-border"
            />
            Langsung jadikan sebagai periode default website
          </label>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={busyId === "create"}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-text-on-primary hover:bg-primary-hover disabled:opacity-60"
            >
              {busyId === "create" ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : null}
              Simpan Periode
            </button>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-lg border border-border px-4 py-2 text-sm font-semibold text-text-muted hover:text-primary"
            >
              Batal
            </button>
          </div>
        </form>
      ) : null}

      {/* Daftar Periode */}
      <div className="space-y-3">
        {periods.map((period) => {
          const isDefault = period.id === defaultPeriodId;

          return (
            <article
              key={period.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-background p-5 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-extrabold text-primary">
                    {period.label}
                  </h2>
                  {period.cabinetName ? (
                    <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-semibold text-primary">
                      {period.cabinetName}
                    </span>
                  ) : null}
                  {isDefault ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2.5 py-0.5 text-xs font-semibold text-success">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Default Aktif
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-xs text-text-muted">
                  URL: <code className="text-primary">/?periode={period.slug}</code>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/ziebazokahuha/periods/${period.id}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-text-on-primary hover:bg-primary-hover"
                >
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                  Kelola Konten
                </Link>

                {isSuperAdmin && !isDefault ? (
                  <button
                    type="button"
                    onClick={() => handleSetDefault(period.id)}
                    disabled={busyId === `default-${period.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-semibold text-primary hover:bg-border/40 disabled:opacity-60"
                  >
                    <Star className="h-3.5 w-3.5" aria-hidden="true" />
                    Jadikan Default
                  </button>
                ) : null}

                {isSuperAdmin && !isDefault && periods.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => handleDelete(period)}
                    disabled={busyId === `delete-${period.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-error/25 px-3 py-2 text-xs font-semibold text-error hover:bg-error/5 disabled:opacity-60"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Hapus
                  </button>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
