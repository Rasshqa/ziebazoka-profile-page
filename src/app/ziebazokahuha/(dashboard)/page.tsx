import { ArrowRight, CalendarRange, Palette, Users } from "lucide-react";
import Link from "next/link";
import { getCurrentAdmin } from "@/lib/auth/session";
import { listPeriodsPaginated } from "@/lib/repositories/admin-repository";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const user = await getCurrentAdmin();
  const { items: periods, total, defaultPeriodId } =
    await listPeriodsPaginated(100, 0);
  const defaultPeriod =
    periods.find((p) => p.id === defaultPeriodId) ?? periods[0] ?? null;

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">
          Panel Pengelola
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-primary sm:text-3xl">
          Selamat datang, {user?.name ?? "Pengurus"}
        </h1>
        <p className="mt-2 text-sm text-text-muted">
          Kelola seluruh periode kepengurusan, tampilan warna, teks halaman,
          program kerja, dan galeri ZIEBAZOKA dari sini tanpa perlu menyentuh
          kode.
        </p>
      </div>

      {/* Ringkasan Periode Aktif */}
      <div className="rounded-xl border border-border bg-background p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
              Periode Default Aktif Saat Ini
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-primary">
              {defaultPeriod
                ? `${defaultPeriod.label}${defaultPeriod.cabinetName ? ` — ${defaultPeriod.cabinetName}` : ""}`
                : "Belum ada periode"}
            </h2>
            <p className="mt-1 text-xs text-text-muted">
              Total periode tersimpan: {total} periode kepengurusan
            </p>
          </div>
          {defaultPeriod ? (
            <Link
              href={`/ziebazokahuha/periods/${defaultPeriod.id}`}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-text-on-primary transition-colors hover:bg-primary-hover"
            >
              Edit Konten Periode Aktif
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : null}
        </div>
      </div>

      {/* Pintasan Cepat */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <Link
          href="/ziebazokahuha/periods"
          className="group rounded-xl border border-border bg-background p-6 transition-shadow hover:shadow-sm"
        >
          <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-text-on-primary">
            <CalendarRange className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="text-base font-bold text-primary group-hover:text-accent">
            Kelola Periode Kepengurusan
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-text-muted">
            Buat periode generasi baru, salin kerangka struktur 1-klik, dan atur
            periode default yang tampil pertama di website.
          </p>
        </Link>

        {user?.role === "SUPER_ADMIN" ? (
          <>
            <Link
              href="/ziebazokahuha/settings"
              className="group rounded-xl border border-border bg-background p-6 transition-shadow hover:shadow-sm"
            >
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-text-on-primary">
                <Palette className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-primary group-hover:text-accent">
                Kustomisasi Tampilan &amp; Teks
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-text-muted">
                Ubah warna tema, logo, seluruh teks halaman, toggle seksi
                Beranda, kontak, dan media sosial resmi.
              </p>
            </Link>

            <Link
              href="/ziebazokahuha/users"
              className="group rounded-xl border border-border bg-background p-6 transition-shadow hover:shadow-sm"
            >
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-text-on-primary">
                <Users className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-primary group-hover:text-accent">
                Akun Admin Lintas Generasi
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-text-muted">
                Tambah akun Super Admin atau Editor untuk pengurus baru dan
                nonaktifkan akun angkatan sebelumnya.
              </p>
            </Link>
          </>
        ) : null}
      </div>
    </div>
  );
}
