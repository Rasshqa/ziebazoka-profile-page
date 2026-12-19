"use client";

import { ArrowLeft, Loader2, Plus, Save, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import type {
  PublicCommission,
  PublicGalleryItem,
  PublicOfficer,
  PublicPeriodSummary,
  PublicProgram,
  PublicSekbid,
} from "@/lib/repositories/public-repository";

interface PeriodEditorProps {
  initialPeriod: PublicPeriodSummary;
  initialMpk: { bph: PublicOfficer[]; commissions: PublicCommission[] };
  initialOsis: { bph: PublicOfficer[]; sekbids: PublicSekbid[] };
  initialPrograms: PublicProgram[];
  initialGallery: PublicGalleryItem[];
}

type EditorTab = "info" | "mpk" | "osis" | "programs" | "gallery";

export function PeriodEditor({
  initialPeriod,
  initialMpk,
  initialOsis,
  initialPrograms,
  initialGallery,
}: PeriodEditorProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<EditorTab>("info");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Tab 1: Info & Visi-Misi
  const [label, setLabel] = useState(initialPeriod.label);
  const [slug, setSlug] = useState(initialPeriod.slug);
  const [cabinetName, setCabinetName] = useState(
    initialPeriod.cabinetName ?? "",
  );
  const [heroImageUrl, setHeroImageUrl] = useState<string | null>(
    initialPeriod.heroImageUrl,
  );
  const [vision, setVision] = useState(initialPeriod.vision ?? "");
  const [missions, setMissions] = useState<string[]>(initialPeriod.missions);

  // Tab 2: MPK
  const [mpkBph, setMpkBph] = useState(
    initialMpk.bph.map((o) => ({
      role: o.role,
      name: o.name,
      photoUrl: o.photoUrl,
    })),
  );
  const [commissions, setCommissions] = useState(
    initialMpk.commissions.map((c) => ({
      code: c.code,
      name: c.name,
      overseesSummary: c.overseesSummary,
      overseesAdditional: c.overseesAdditional,
      overseesSekbidNumbers: c.overseesSekbids.map((s) => s.number),
      coordinatorName: c.coordinatorName,
      coordinatorPhotoUrl: c.coordinatorPhotoUrl,
      members: c.members.map((m) => ({ name: m.name, photoUrl: m.photoUrl })),
    })),
  );

  // Tab 3: OSIS
  const [osisBph, setOsisBph] = useState(
    initialOsis.bph.map((o) => ({
      role: o.role,
      name: o.name,
      photoUrl: o.photoUrl,
    })),
  );
  const [sekbids, setSekbids] = useState(
    initialOsis.sekbids.map((s) => ({
      number: s.number,
      code: s.code,
      name: s.name,
      coordinatorName: s.coordinatorName ?? "",
      coordinatorPhotoUrl: s.coordinatorPhotoUrl,
      members: s.members.map((m) => ({ name: m.name, photoUrl: m.photoUrl })),
    })),
  );

  // Tab 4: Programs
  const [programs, setPrograms] = useState(
    initialPrograms.map((p) => ({
      title: p.title,
      organization: p.organization,
      unit: p.unit,
      status: p.status,
      schedule: p.schedule ?? "",
      summary: p.summary,
    })),
  );

  // Tab 5: Gallery
  const [gallery, setGallery] = useState(
    initialGallery.map((g) => ({
      title: g.title,
      category: g.category,
      date: g.date,
      imageUrl: g.imageUrl,
      alt: g.alt,
      caption: g.caption ?? "",
    })),
  );

  async function saveInfo() {
    setSaving(true);
    setFeedback(null);
    try {
      const response = await fetch(`/api/admin/periods/${initialPeriod.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: label.trim(),
          slug: slug.trim(),
          cabinetName: cabinetName.trim() || null,
          heroImageUrl,
          vision: vision.trim() || null,
          missions: missions.map((m) => m.trim()).filter(Boolean),
        }),
      });
      const json = (await response.json()) as { error?: { message: string } };
      if (!response.ok) {
        setFeedback({
          type: "error",
          text: json.error?.message ?? "Gagal menyimpan informasi periode.",
        });
        return;
      }
      setFeedback({
        type: "success",
        text: "Informasi periode, foto hero, dan visi-misi berhasil disimpan.",
      });
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function saveSection(
    section: "mpk" | "osis" | "programs" | "gallery",
    payload: unknown,
    successText: string,
  ) {
    setSaving(true);
    setFeedback(null);
    try {
      const response = await fetch(
        `/api/admin/periods/${initialPeriod.id}/content`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const json = (await response.json()) as { error?: { message: string } };
      if (!response.ok) {
        setFeedback({
          type: "error",
          text: json.error?.message ?? `Gagal menyimpan bagian ${section}.`,
        });
        return;
      }
      setFeedback({ type: "success", text: successText });
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  const tabs: { id: EditorTab; label: string }[] = [
    { id: "info", label: "Info, Foto Hero & Visi-Misi" },
    { id: "mpk", label: `MPK (${mpkBph.length} Pengurus Inti, ${commissions.length} Komisi)` },
    { id: "osis", label: `OSIS (${osisBph.length} Pengurus Inti, ${sekbids.length} Sekbid)` },
    { id: "programs", label: `Program Kerja (${programs.length})` },
    { id: "gallery", label: `Galeri (${gallery.length})` },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/ziebazokahuha/periods"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-muted hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Kembali ke Daftar Periode
          </Link>
          <h1 className="mt-1 text-2xl font-extrabold text-primary">
            Kelola Periode {label}
          </h1>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-background p-1.5">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveTab(tab.id);
              setFeedback(null);
            }}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === tab.id
                ? "bg-primary text-text-on-primary"
                : "text-text-muted hover:bg-surface hover:text-primary"
            }`}
          >
            {tab.label}
          </button>
        ))}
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

      {/* TAB 1: INFO, HERO PHOTO, VISI-MISI */}
      {activeTab === "info" ? (
        <div className="space-y-6 rounded-xl border border-border bg-background p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-muted">
                Label Periode
              </label>
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="w-full rounded-lg border border-border px-3 py-2 text-sm text-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-muted">
                Slug URL
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full rounded-lg border border-border px-3 py-2 text-sm text-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-muted">
                Nama Kabinet / Angkatan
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

          <ImageUploadField
            label="Foto Bersama Hero Section Periode Ini"
            value={heroImageUrl}
            onChange={setHeroImageUrl}
            folder={`hero-${slug}`}
            helperText="Gunakan foto lanskap rasio 16:10 atau 16:9 (maks 4 MB, format JPG/PNG/WebP/AVIF)."
          />

          <div>
            <label className="mb-1 block text-xs font-semibold text-text-muted">
              Visi Periode {label}
            </label>
            <textarea
              rows={3}
              value={vision}
              onChange={(e) => setVision(e.target.value)}
              placeholder="Kosongkan jika visi belum ditetapkan (akan tampil Empty State bersih)."
              className="w-full rounded-lg border border-border px-3 py-2 text-sm text-primary"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                Daftar Misi ({missions.length})
              </label>
              <button
                type="button"
                onClick={() => setMissions((prev) => [...prev, ""])}
                className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-primary hover:bg-surface"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Tambah Poin Misi
              </button>
            </div>
            {missions.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="text-xs font-bold text-text-muted">
                  {idx + 1}.
                </span>
                <input
                  type="text"
                  value={item}
                  onChange={(e) => {
                    const next = [...missions];
                    next[idx] = e.target.value;
                    setMissions(next);
                  }}
                  placeholder={`Tulis misi ke-${idx + 1}`}
                  className="flex-1 rounded-lg border border-border px-3 py-2 text-sm text-primary"
                />
                <button
                  type="button"
                  onClick={() =>
                    setMissions((prev) => prev.filter((_, i) => i !== idx))
                  }
                  aria-label="Hapus misi"
                  className="rounded-lg border border-error/25 p-2 text-error hover:bg-error/5"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={saveInfo}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-text-on-primary hover:bg-primary-hover disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            Simpan Info &amp; Visi-Misi
          </button>
        </div>
      ) : null}

      {/* TAB 2: MPK */}
      {activeTab === "mpk" ? (
        <div className="space-y-6 rounded-xl border border-border bg-background p-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-primary">
                Pengurus Inti MPK
              </h2>
              <button
                type="button"
                onClick={() =>
                  setMpkBph((prev) => [
                    ...prev,
                    { role: "", name: "", photoUrl: null },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-primary hover:bg-surface"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Tambah Pengurus Inti MPK
              </button>
            </div>

            {mpkBph.map((officer, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-3 rounded-lg border border-border bg-surface/40 p-3.5 sm:grid-cols-12"
              >
                <input
                  type="text"
                  value={officer.role}
                  onChange={(e) => {
                    const next = [...mpkBph];
                    next[idx] = { ...next[idx], role: e.target.value };
                    setMpkBph(next);
                  }}
                  placeholder="Jabatan (mis. Ketua MPK)"
                  className="rounded-lg border border-border bg-background px-3 py-2 text-sm sm:col-span-5"
                />
                <input
                  type="text"
                  value={officer.name}
                  onChange={(e) => {
                    const next = [...mpkBph];
                    next[idx] = { ...next[idx], name: e.target.value };
                    setMpkBph(next);
                  }}
                  placeholder="Nama Lengkap"
                  className="rounded-lg border border-border bg-background px-3 py-2 text-sm sm:col-span-6"
                />
                <button
                  type="button"
                  onClick={() =>
                    setMpkBph((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="inline-flex items-center justify-center rounded-lg border border-error/25 p-2 text-error hover:bg-error/5 sm:col-span-1"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>

          <div className="space-y-4 border-t border-border pt-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-primary">
                Komisi MPK ({commissions.length})
              </h2>
              <button
                type="button"
                onClick={() =>
                  setCommissions((prev) => [
                    ...prev,
                    {
                      code: `Komisi ${String.fromCharCode(65 + prev.length)}`,
                      name: "",
                      overseesSummary: "",
                      overseesAdditional: [],
                      overseesSekbidNumbers: [],
                      coordinatorName: "",
                      coordinatorPhotoUrl: null,
                      members: [],
                    },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-primary hover:bg-surface"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Tambah Komisi
              </button>
            </div>

            {commissions.map((c, idx) => (
              <div
                key={idx}
                className="space-y-3 rounded-xl border border-border bg-surface/40 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase text-accent">
                    {c.code || `Komisi #${idx + 1}`}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setCommissions((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-error hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Hapus Komisi
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    value={c.code}
                    onChange={(e) => {
                      const next = [...commissions];
                      next[idx] = { ...next[idx], code: e.target.value };
                      setCommissions(next);
                    }}
                    placeholder="Kode (Komisi A)"
                    className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={c.name}
                    onChange={(e) => {
                      const next = [...commissions];
                      next[idx] = { ...next[idx], name: e.target.value };
                      setCommissions(next);
                    }}
                    placeholder="Nama Komisi"
                    className="rounded-lg border border-border bg-background px-3 py-2 text-sm sm:col-span-2"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={c.coordinatorName}
                    onChange={(e) => {
                      const next = [...commissions];
                      next[idx] = {
                        ...next[idx],
                        coordinatorName: e.target.value,
                      };
                      setCommissions(next);
                    }}
                    placeholder="Nama Koordinator Komisi"
                    className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={c.overseesSummary}
                    onChange={(e) => {
                      const next = [...commissions];
                      next[idx] = {
                        ...next[idx],
                        overseesSummary: e.target.value,
                      };
                      setCommissions(next);
                    }}
                    placeholder="Ringkasan (mis. Membawahi Seksi Bidang 1, 4, dan 7)"
                    className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
                  />
                </div>

                {/* Checklist Sekbid yang diawasi */}
                <div>
                  <p className="mb-1.5 text-xs font-semibold text-text-muted">
                    Sekbid OSIS yang Dibawahi:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {sekbids.map((s) => {
                      const checked = c.overseesSekbidNumbers.includes(s.number);
                      return (
                        <label
                          key={s.number}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-primary"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              const next = [...commissions];
                              const current = next[idx].overseesSekbidNumbers;
                              next[idx] = {
                                ...next[idx],
                                overseesSekbidNumbers: e.target.checked
                                  ? [...current, s.number].sort((a, b) => a - b)
                                  : current.filter((n) => n !== s.number),
                              };
                              setCommissions(next);
                            }}
                          />
                          {s.code}
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Anggota Komisi (1 nama per baris agar mudah untuk orang awam) */}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-text-muted">
                    Daftar Anggota (tulis 1 nama per baris)
                  </label>
                  <textarea
                    rows={4}
                    value={c.members.map((m) => m.name).join("\n")}
                    onChange={(e) => {
                      const names = e.target.value
                        .split("\n")
                        .map((line) => ({ name: line, photoUrl: null }));
                      const next = [...commissions];
                      next[idx] = { ...next[idx], members: names };
                      setCommissions(next);
                    }}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-primary"
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={() =>
              saveSection(
                "mpk",
                {
                  section: "mpk",
                  bph: mpkBph.filter((o) => o.role.trim() && o.name.trim()),
                  commissions: commissions.map((c) => ({
                    ...c,
                    members: c.members
                      .map((m) => ({
                        name: m.name.trim(),
                        photoUrl: m.photoUrl,
                      }))
                      .filter((m) => m.name.length > 0),
                  })),
                },
                "Data kepengurusan MPK berhasil disimpan.",
              )
            }
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-text-on-primary hover:bg-primary-hover disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            Simpan Kepengurusan MPK
          </button>
        </div>
      ) : null}

      {/* TAB 3: OSIS */}
      {activeTab === "osis" ? (
        <div className="space-y-6 rounded-xl border border-border bg-background p-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-primary">
                Pengurus Inti OSIS
              </h2>
              <button
                type="button"
                onClick={() =>
                  setOsisBph((prev) => [
                    ...prev,
                    { role: "", name: "", photoUrl: null },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-primary hover:bg-surface"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Tambah Pengurus Inti OSIS
              </button>
            </div>

            {osisBph.map((officer, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-3 rounded-lg border border-border bg-surface/40 p-3.5 sm:grid-cols-12"
              >
                <input
                  type="text"
                  value={officer.role}
                  onChange={(e) => {
                    const next = [...osisBph];
                    next[idx] = { ...next[idx], role: e.target.value };
                    setOsisBph(next);
                  }}
                  placeholder="Jabatan (mis. Ketua OSIS)"
                  className="rounded-lg border border-border bg-background px-3 py-2 text-sm sm:col-span-5"
                />
                <input
                  type="text"
                  value={officer.name}
                  onChange={(e) => {
                    const next = [...osisBph];
                    next[idx] = { ...next[idx], name: e.target.value };
                    setOsisBph(next);
                  }}
                  placeholder="Nama Lengkap"
                  className="rounded-lg border border-border bg-background px-3 py-2 text-sm sm:col-span-6"
                />
                <button
                  type="button"
                  onClick={() =>
                    setOsisBph((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="inline-flex items-center justify-center rounded-lg border border-error/25 p-2 text-error hover:bg-error/5 sm:col-span-1"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>

          <div className="space-y-4 border-t border-border pt-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-primary">
                Seksi Bidang OSIS ({sekbids.length})
              </h2>
              <button
                type="button"
                onClick={() =>
                  setSekbids((prev) => [
                    ...prev,
                    {
                      number: prev.length + 1,
                      code: `SEKBID ${prev.length + 1}`,
                      name: "",
                      coordinatorName: "",
                      coordinatorPhotoUrl: null,
                      members: [],
                    },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-primary hover:bg-surface"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Tambah Sekbid
              </button>
            </div>

            {sekbids.map((s, idx) => (
              <div
                key={idx}
                className="space-y-3 rounded-xl border border-border bg-surface/40 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-accent">
                    {s.code}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setSekbids((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-error hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Hapus
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                  <input
                    type="number"
                    min={1}
                    value={s.number}
                    onChange={(e) => {
                      const num = Number.parseInt(e.target.value, 10) || 1;
                      const next = [...sekbids];
                      next[idx] = {
                        ...next[idx],
                        number: num,
                        code: `SEKBID ${num}`,
                      };
                      setSekbids(next);
                    }}
                    className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={s.name}
                    onChange={(e) => {
                      const next = [...sekbids];
                      next[idx] = { ...next[idx], name: e.target.value };
                      setSekbids(next);
                    }}
                    placeholder="Nama Seksi Bidang"
                    className="rounded-lg border border-border bg-background px-3 py-2 text-sm sm:col-span-3"
                  />
                </div>

                <input
                  type="text"
                  value={s.coordinatorName}
                  onChange={(e) => {
                    const next = [...sekbids];
                    next[idx] = {
                      ...next[idx],
                      coordinatorName: e.target.value,
                    };
                    setSekbids(next);
                  }}
                  placeholder="Nama Koordinator Sekbid (opsional)"
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                />

                <div>
                  <label className="mb-1 block text-xs font-semibold text-text-muted">
                    Anggota Sekbid (1 nama per baris)
                  </label>
                  <textarea
                    rows={3}
                    value={s.members.map((m) => m.name).join("\n")}
                    onChange={(e) => {
                      const next = [...sekbids];
                      next[idx] = {
                        ...next[idx],
                        members: e.target.value
                          .split("\n")
                          .map((line) => ({ name: line, photoUrl: null })),
                      };
                      setSekbids(next);
                    }}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={() =>
              saveSection(
                "osis",
                {
                  section: "osis",
                  bph: osisBph.filter((o) => o.role.trim() && o.name.trim()),
                  sekbids: sekbids.map((s) => ({
                    ...s,
                    coordinatorName: s.coordinatorName.trim() || null,
                    members: s.members
                      .map((m) => ({
                        name: m.name.trim(),
                        photoUrl: m.photoUrl,
                      }))
                      .filter((m) => m.name.length > 0),
                  })),
                },
                "Data kepengurusan OSIS berhasil disimpan.",
              )
            }
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-text-on-primary hover:bg-primary-hover disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            Simpan Kepengurusan OSIS
          </button>
        </div>
      ) : null}

      {/* TAB 4: PROGRAM KERJA */}
      {activeTab === "programs" ? (
        <div className="space-y-4 rounded-xl border border-border bg-background p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-primary">
              Daftar Program Kerja ({programs.length})
            </h2>
            <button
              type="button"
              onClick={() =>
                setPrograms((prev) => [
                  ...prev,
                  {
                    title: "",
                    organization: "OSIS",
                    unit: "SEKBID 1",
                    status: "Direncanakan",
                    schedule: "",
                    summary: "",
                  },
                ])
              }
              className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-primary hover:bg-surface"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Tambah Program Kerja
            </button>
          </div>

          {programs.map((item, idx) => (
            <div
              key={idx}
              className="space-y-3 rounded-xl border border-border bg-surface/40 p-4"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => {
                    const next = [...programs];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setPrograms(next);
                  }}
                  placeholder="Nama Program Kerja"
                  className="rounded-lg border border-border bg-background px-3 py-2 text-sm sm:col-span-2"
                />
                <select
                  value={item.organization}
                  onChange={(e) => {
                    const next = [...programs];
                    next[idx] = {
                      ...next[idx],
                      organization: e.target.value as "OSIS" | "MPK" | "BERSAMA",
                    };
                    setPrograms(next);
                  }}
                  className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
                >
                  <option value="OSIS">OSIS</option>
                  <option value="MPK">MPK</option>
                  <option value="BERSAMA">BERSAMA</option>
                </select>
                <select
                  value={item.status}
                  onChange={(e) => {
                    const next = [...programs];
                    next[idx] = {
                      ...next[idx],
                      status: e.target.value as
                        | "Direncanakan"
                        | "Berlangsung"
                        | "Selesai",
                    };
                    setPrograms(next);
                  }}
                  className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
                >
                  <option value="Direncanakan">Direncanakan</option>
                  <option value="Berlangsung">Berlangsung</option>
                  <option value="Selesai">Selesai</option>
                </select>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={item.unit}
                  onChange={(e) => {
                    const next = [...programs];
                    next[idx] = { ...next[idx], unit: e.target.value };
                    setPrograms(next);
                  }}
                  placeholder="Penanggung Jawab (mis. SEKBID 4 / Komisi B)"
                  className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={item.schedule}
                  onChange={(e) => {
                    const next = [...programs];
                    next[idx] = { ...next[idx], schedule: e.target.value };
                    setPrograms(next);
                  }}
                  placeholder="Jadwal (opsional, mis. Agustus 2026)"
                  className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
                />
              </div>

              <div className="flex gap-2">
                <textarea
                  rows={2}
                  value={item.summary}
                  onChange={(e) => {
                    const next = [...programs];
                    next[idx] = { ...next[idx], summary: e.target.value };
                    setPrograms(next);
                  }}
                  placeholder="Deskripsi singkat program kerja"
                  className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() =>
                    setPrograms((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="self-start rounded-lg border border-error/25 p-2 text-error hover:bg-error/5"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}

          <button
            type="button"
            disabled={saving}
            onClick={() =>
              saveSection(
                "programs",
                {
                  section: "programs",
                  items: programs
                    .filter((p) => p.title.trim() && p.summary.trim())
                    .map((p) => ({
                      ...p,
                      schedule: p.schedule.trim() || null,
                    })),
                },
                "Daftar program kerja berhasil disimpan.",
              )
            }
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-text-on-primary hover:bg-primary-hover disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            Simpan Program Kerja
          </button>
        </div>
      ) : null}

      {/* TAB 5: GALERI */}
      {activeTab === "gallery" ? (
        <div className="space-y-4 rounded-xl border border-border bg-background p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-primary">
              Galeri Kegiatan ({gallery.length})
            </h2>
            <button
              type="button"
              onClick={() =>
                setGallery((prev) => [
                  ...prev,
                  {
                    title: "",
                    category: "Kegiatan",
                    date: "",
                    imageUrl: "",
                    alt: "",
                    caption: "",
                  },
                ])
              }
              className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-primary hover:bg-surface"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Tambah Foto Galeri
            </button>
          </div>

          {gallery.map((item, idx) => (
            <div
              key={idx}
              className="space-y-3 rounded-xl border border-border bg-surface/40 p-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-accent">
                  Foto #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setGallery((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-error hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Hapus
                </button>
              </div>

              <ImageUploadField
                label="File Foto Kegiatan"
                value={item.imageUrl || null}
                onChange={(url) => {
                  const next = [...gallery];
                  next[idx] = { ...next[idx], imageUrl: url ?? "" };
                  setGallery(next);
                }}
                folder={`gallery-${slug}`}
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => {
                    const next = [...gallery];
                    next[idx] = {
                      ...next[idx],
                      title: e.target.value,
                      alt: next[idx].alt || e.target.value,
                    };
                    setGallery(next);
                  }}
                  placeholder="Judul Kegiatan"
                  className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={item.category}
                  onChange={(e) => {
                    const next = [...gallery];
                    next[idx] = { ...next[idx], category: e.target.value };
                    setGallery(next);
                  }}
                  placeholder="Kategori (mis. Pelantikan)"
                  className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={item.date}
                  onChange={(e) => {
                    const next = [...gallery];
                    next[idx] = { ...next[idx], date: e.target.value };
                    setGallery(next);
                  }}
                  placeholder="Tanggal (mis. 15 Agustus 2026)"
                  className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
                />
              </div>

              <input
                type="text"
                value={item.caption}
                onChange={(e) => {
                  const next = [...gallery];
                  next[idx] = { ...next[idx], caption: e.target.value };
                  setGallery(next);
                }}
                placeholder="Keterangan singkat (opsional)"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
          ))}

          <button
            type="button"
            disabled={saving}
            onClick={() =>
              saveSection(
                "gallery",
                {
                  section: "gallery",
                  items: gallery
                    .filter((g) => g.title.trim() && g.imageUrl.trim())
                    .map((g) => ({
                      ...g,
                      alt: g.alt.trim() || g.title.trim(),
                      caption: g.caption.trim() || null,
                    })),
                },
                "Galeri kegiatan berhasil disimpan.",
              )
            }
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-text-on-primary hover:bg-primary-hover disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            Simpan Galeri Kegiatan
          </button>
        </div>
      ) : null}
    </div>
  );
}
