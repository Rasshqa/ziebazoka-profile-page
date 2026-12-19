"use client";

import { Loader2, Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import {
  DEFAULT_SITE_COPY,
  DEFAULT_THEME_COLORS,
} from "@/lib/defaults/site-defaults";
import type { SiteSettingsInput, ThemeColors } from "@/lib/schemas/cms";

interface SettingsEditorProps {
  initialSettings: SiteSettingsInput;
}

type SettingsTab = "identity" | "theme" | "copy" | "contact";

const COLOR_FIELDS: { key: keyof ThemeColors; label: string }[] = [
  { key: "primary", label: "Warna Utama (Primary / Navy)" },
  { key: "primaryHover", label: "Warna Utama Saat Hover" },
  { key: "accent", label: "Warna Aksen (Link & Eyebrow)" },
  { key: "accentHover", label: "Warna Aksen Saat Hover" },
  { key: "background", label: "Latar Halaman (Background)" },
  { key: "surface", label: "Permukaan Kartu / Seksi (Surface)" },
  { key: "border", label: "Garis Batas (Border)" },
  { key: "textPrimary", label: "Teks Utama" },
  { key: "textMuted", label: "Teks Sekunder / Deskripsi" },
  { key: "textOnPrimary", label: "Teks di Atas Warna Utama" },
];

export function SettingsEditor({ initialSettings }: SettingsEditorProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<SettingsTab>("identity");
  const [settings, setSettings] = useState<SiteSettingsInput>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSave() {
    setSaving(true);
    setFeedback(null);
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const json = (await response.json()) as { error?: { message: string } };
      if (!response.ok) {
        setFeedback({
          type: "error",
          text: json.error?.message ?? "Gagal menyimpan pengaturan situs.",
        });
        return;
      }
      setFeedback({
        type: "success",
        text: "Seluruh pengaturan tampilan & teks situs berhasil disimpan dan langsung aktif.",
      });
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Terjadi kesalahan jaringan." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">
            Kustomisasi Global
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-primary">
            Tampilan, Warna &amp; Teks Website
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Ubah seluruh elemen tampilan website mulai dari identitas, palet
            warna, teks setiap halaman, hingga kontak resmi.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-text-on-primary hover:bg-primary-hover disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="h-4 w-4" aria-hidden="true" />
          )}
          Simpan Semua Perubahan
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-background p-1.5">
        {(
          [
            { id: "identity", label: "Identitas & Logo" },
            { id: "theme", label: "Tema & Warna" },
            { id: "copy", label: "Teks & Seksi Halaman" },
            { id: "contact", label: "Kontak & Sosmed" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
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

      {/* TAB 1: IDENTITAS */}
      {activeTab === "identity" ? (
        <div className="space-y-5 rounded-xl border border-border bg-background p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-muted">
                Nama Organisasi Singkat
              </label>
              <input
                type="text"
                value={settings.orgName}
                onChange={(e) =>
                  setSettings({ ...settings, orgName: e.target.value })
                }
                className="w-full rounded-lg border border-border px-3 py-2 text-sm text-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-muted">
                Nama Lengkap Organisasi
              </label>
              <input
                type="text"
                value={settings.orgFullName}
                onChange={(e) =>
                  setSettings({ ...settings, orgFullName: e.target.value })
                }
                className="w-full rounded-lg border border-border px-3 py-2 text-sm text-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-muted">
                Nama Sekolah
              </label>
              <input
                type="text"
                value={settings.schoolName}
                onChange={(e) =>
                  setSettings({ ...settings, schoolName: e.target.value })
                }
                className="w-full rounded-lg border border-border px-3 py-2 text-sm text-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-muted">
                Singkatan Sekolah (contoh: SMAKZIE)
              </label>
              <input
                type="text"
                value={settings.schoolAlias}
                onChange={(e) =>
                  setSettings({ ...settings, schoolAlias: e.target.value })
                }
                className="w-full rounded-lg border border-border px-3 py-2 text-sm text-primary"
              />
            </div>
          </div>

          <ImageUploadField
            label="Logo Utama Header & Footer"
            value={settings.logoUrl}
            onChange={(url) =>
              setSettings({
                ...settings,
                logoUrl: url ?? "/images/logo-ziebazoka.png",
              })
            }
            folder="branding"
            helperText="Logo tetap SMK Negeri 1 Cianjur, MPK, dan OSIS tetap terjaga secara resmi."
          />
        </div>
      ) : null}

      {/* TAB 2: TEMA & WARNA */}
      {activeTab === "theme" ? (
        <div className="space-y-5 rounded-xl border border-border bg-background p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-text-muted">
              Pilih warna menggunakan color picker atau kode hex{" "}
              <code>#RRGGBB</code>.
            </p>
            <button
              type="button"
              onClick={() =>
                setSettings({
                  ...settings,
                  themeColors: DEFAULT_THEME_COLORS,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-primary hover:bg-surface"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset ke Warna Logo ZIEBAZOKA
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {COLOR_FIELDS.map((field) => (
              <div
                key={field.key}
                className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface/50 p-3.5"
              >
                <div>
                  <p className="text-xs font-semibold text-primary">
                    {field.label}
                  </p>
                  <input
                    type="text"
                    value={settings.themeColors[field.key]}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        themeColors: {
                          ...settings.themeColors,
                          [field.key]: e.target.value,
                        },
                      })
                    }
                    className="mt-1 w-28 rounded border border-border bg-background px-2 py-1 font-mono text-xs text-primary"
                  />
                </div>
                <input
                  type="color"
                  aria-label={field.label}
                  value={settings.themeColors[field.key]}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      themeColors: {
                        ...settings.themeColors,
                        [field.key]: e.target.value,
                      },
                    })
                  }
                  className="h-10 w-12 cursor-pointer rounded border border-border bg-background p-0.5"
                />
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* TAB 3: TEKS & SEKSI HALAMAN */}
      {activeTab === "copy" ? (
        <div className="space-y-6 rounded-xl border border-border bg-background p-6">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setSettings({ ...settings, copy: DEFAULT_SITE_COPY })
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-primary hover:bg-surface"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Semua Teks ke Default
            </button>
          </div>

          {/* Navigasi */}
          <fieldset className="space-y-3 rounded-xl border border-border p-4">
            <legend className="px-2 text-xs font-bold uppercase tracking-wider text-accent">
              Label Menu Navigasi
            </legend>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {(
                [
                  ["home", "Beranda"],
                  ["about", "Tentang"],
                  ["leadership", "Kepengurusan"],
                  ["programs", "Program Kerja"],
                  ["gallery", "Galeri"],
                  ["contact", "Kontak"],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <label className="mb-1 block text-xs font-semibold text-text-muted">
                    {label}
                  </label>
                  <input
                    type="text"
                    value={settings.copy.nav[key]}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        copy: {
                          ...settings.copy,
                          nav: { ...settings.copy.nav, [key]: e.target.value },
                        },
                      })
                    }
                    className="w-full rounded-lg border border-border px-3 py-2 text-sm text-primary"
                  />
                </div>
              ))}
            </div>
          </fieldset>

          {/* Hero */}
          <fieldset className="space-y-3 rounded-xl border border-border p-4">
            <legend className="px-2 text-xs font-bold uppercase tracking-wider text-accent">
              Hero Beranda
            </legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-text-muted">
                  Teks Badge Periode
                </label>
                <input
                  type="text"
                  value={settings.copy.hero.badgePrefix}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      copy: {
                        ...settings.copy,
                        hero: {
                          ...settings.copy.hero,
                          badgePrefix: e.target.value,
                        },
                      },
                    })
                  }
                  className="w-full rounded-lg border border-border px-3 py-2 text-sm text-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-text-muted">
                  Caption Foto Hero
                </label>
                <input
                  type="text"
                  value={settings.copy.hero.photoCaption}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      copy: {
                        ...settings.copy,
                        hero: {
                          ...settings.copy.hero,
                          photoCaption: e.target.value,
                        },
                      },
                    })
                  }
                  className="w-full rounded-lg border border-border px-3 py-2 text-sm text-primary"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-muted">
                Tagline Organisasi
              </label>
              <input
                type="text"
                value={settings.copy.hero.tagline}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    copy: {
                      ...settings.copy,
                      hero: { ...settings.copy.hero, tagline: e.target.value },
                    },
                  })
                }
                className="w-full rounded-lg border border-border px-3 py-2 text-sm text-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-muted">
                Deskripsi Utama Hero &amp; Tentang
              </label>
              <textarea
                rows={3}
                value={settings.copy.hero.description}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    copy: {
                      ...settings.copy,
                      hero: {
                        ...settings.copy.hero,
                        description: e.target.value,
                      },
                    },
                  })
                }
                className="w-full rounded-lg border border-border px-3 py-2 text-sm text-primary"
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-text-muted">
                  Label Tombol Utama
                </label>
                <input
                  type="text"
                  value={settings.copy.hero.primaryCtaLabel}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      copy: {
                        ...settings.copy,
                        hero: {
                          ...settings.copy.hero,
                          primaryCtaLabel: e.target.value,
                        },
                      },
                    })
                  }
                  className="w-full rounded-lg border border-border px-3 py-2 text-sm text-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-text-muted">
                  Label Tombol Sekunder
                </label>
                <input
                  type="text"
                  value={settings.copy.hero.secondaryCtaLabel}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      copy: {
                        ...settings.copy,
                        hero: {
                          ...settings.copy.hero,
                          secondaryCtaLabel: e.target.value,
                        },
                      },
                    })
                  }
                  className="w-full rounded-lg border border-border px-3 py-2 text-sm text-primary"
                />
              </div>
            </div>
          </fieldset>

          {/* Toggle & Judul Seksi Beranda */}
          <fieldset className="space-y-4 rounded-xl border border-border p-4">
            <legend className="px-2 text-xs font-bold uppercase tracking-wider text-accent">
              Tampil / Sembunyikan Seksi Beranda &amp; Judul
            </legend>
            <div className="flex flex-wrap gap-4">
              {(
                [
                  ["showDualBody", "Kartu MPK & OSIS"],
                  ["showCommissions", "Highlight Komisi MPK"],
                  ["showPrograms", "Preview Program Kerja"],
                  ["showGallery", "Preview Galeri"],
                  ["showContactBanner", "Banner Kontak"],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-semibold text-primary"
                >
                  <input
                    type="checkbox"
                    checked={settings.copy.homeSections[key]}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        copy: {
                          ...settings.copy,
                          homeSections: {
                            ...settings.copy.homeSections,
                            [key]: e.target.checked,
                          },
                        },
                      })
                    }
                  />
                  {label}
                </label>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-text-muted">
                  Judul Seksi MPK &amp; OSIS
                </label>
                <input
                  type="text"
                  value={settings.copy.homeSections.dualBodyTitle}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      copy: {
                        ...settings.copy,
                        homeSections: {
                          ...settings.copy.homeSections,
                          dualBodyTitle: e.target.value,
                        },
                      },
                    })
                  }
                  className="w-full rounded-lg border border-border px-3 py-2 text-sm text-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-text-muted">
                  Judul Banner Kontak
                </label>
                <input
                  type="text"
                  value={settings.copy.homeSections.contactBannerTitle}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      copy: {
                        ...settings.copy,
                        homeSections: {
                          ...settings.copy.homeSections,
                          contactBannerTitle: e.target.value,
                        },
                      },
                    })
                  }
                  className="w-full rounded-lg border border-border px-3 py-2 text-sm text-primary"
                />
              </div>
            </div>
          </fieldset>

          {/* Footer */}
          <fieldset className="space-y-3 rounded-xl border border-border p-4">
            <legend className="px-2 text-xs font-bold uppercase tracking-wider text-accent">
              Teks Footer
            </legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-text-muted">
                  Teks Hak Cipta
                </label>
                <input
                  type="text"
                  value={settings.copy.footer.copyrightText}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      copy: {
                        ...settings.copy,
                        footer: {
                          ...settings.copy.footer,
                          copyrightText: e.target.value,
                        },
                      },
                    })
                  }
                  className="w-full rounded-lg border border-border px-3 py-2 text-sm text-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-text-muted">
                  Kredit Pengelola
                </label>
                <input
                  type="text"
                  value={settings.copy.footer.creditText}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      copy: {
                        ...settings.copy,
                        footer: {
                          ...settings.copy.footer,
                          creditText: e.target.value,
                        },
                      },
                    })
                  }
                  className="w-full rounded-lg border border-border px-3 py-2 text-sm text-primary"
                />
              </div>
            </div>
          </fieldset>
        </div>
      ) : null}

      {/* TAB 4: KONTAK & SOSMED */}
      {activeTab === "contact" ? (
        <div className="space-y-5 rounded-xl border border-border bg-background p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-muted">
                Alamat Sekolah
              </label>
              <input
                type="text"
                value={settings.contact.address}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    contact: { ...settings.contact, address: e.target.value },
                  })
                }
                className="w-full rounded-lg border border-border px-3 py-2 text-sm text-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-muted">
                Kota / Kabupaten
              </label>
              <input
                type="text"
                value={settings.contact.city}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    contact: { ...settings.contact, city: e.target.value },
                  })
                }
                className="w-full rounded-lg border border-border px-3 py-2 text-sm text-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-muted">
                Email Resmi (opsional)
              </label>
              <input
                type="email"
                value={settings.contact.email ?? ""}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    contact: {
                      ...settings.contact,
                      email: e.target.value.trim() || null,
                    },
                  })
                }
                placeholder="osismpk@smkn1cianjur.sch.id"
                className="w-full rounded-lg border border-border px-3 py-2 text-sm text-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-muted">
                Jam Operasional
              </label>
              <input
                type="text"
                value={settings.contact.operationalHours}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    contact: {
                      ...settings.contact,
                      operationalHours: e.target.value,
                    },
                  })
                }
                className="w-full rounded-lg border border-border px-3 py-2 text-sm text-primary"
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-border pt-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-primary">
                Akun Media Sosial Resmi
              </h2>
              <button
                type="button"
                onClick={() =>
                  setSettings({
                    ...settings,
                    contact: {
                      ...settings.contact,
                      socials: [
                        ...settings.contact.socials,
                        { platform: "Instagram", handle: "@", url: "https://" },
                      ],
                    },
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-primary hover:bg-surface"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Tambah Sosmed
              </button>
            </div>

            {settings.contact.socials.map((social, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-3 rounded-lg border border-border bg-surface/50 p-3 sm:grid-cols-12"
              >
                <input
                  type="text"
                  value={social.platform}
                  onChange={(e) => {
                    const next = [...settings.contact.socials];
                    next[idx] = { ...next[idx], platform: e.target.value };
                    setSettings({
                      ...settings,
                      contact: { ...settings.contact, socials: next },
                    });
                  }}
                  placeholder="Platform (Instagram/TikTok)"
                  className="rounded-lg border border-border bg-background px-3 py-2 text-sm sm:col-span-3"
                />
                <input
                  type="text"
                  value={social.handle}
                  onChange={(e) => {
                    const next = [...settings.contact.socials];
                    next[idx] = { ...next[idx], handle: e.target.value };
                    setSettings({
                      ...settings,
                      contact: { ...settings.contact, socials: next },
                    });
                  }}
                  placeholder="@ziebazoka"
                  className="rounded-lg border border-border bg-background px-3 py-2 text-sm sm:col-span-3"
                />
                <input
                  type="url"
                  value={social.url}
                  onChange={(e) => {
                    const next = [...settings.contact.socials];
                    next[idx] = { ...next[idx], url: e.target.value };
                    setSettings({
                      ...settings,
                      contact: { ...settings.contact, socials: next },
                    });
                  }}
                  placeholder="https://instagram.com/ziebazoka"
                  className="rounded-lg border border-border bg-background px-3 py-2 text-sm sm:col-span-5"
                />
                <button
                  type="button"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      contact: {
                        ...settings.contact,
                        socials: settings.contact.socials.filter(
                          (_, i) => i !== idx,
                        ),
                      },
                    })
                  }
                  className="inline-flex items-center justify-center rounded-lg border border-error/25 p-2 text-error hover:bg-error/5 sm:col-span-1"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
