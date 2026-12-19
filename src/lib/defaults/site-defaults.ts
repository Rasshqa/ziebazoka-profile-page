import type {
  SiteContact,
  SiteCopy,
  SiteSettingsInput,
  ThemeColors,
} from "@/lib/schemas/cms";

export const FIXED_LOGOS = {
  ziebazoka: "/images/logo-ziebazoka.png",
  school: "/images/logo-smkn1-cianjur.png",
  mpk: "/images/logo-mpk.png",
  osis: "/images/logo-osis.png",
} as const;

export const DEFAULT_HERO_IMAGE_2026 = "/images/hero-2026-2027.jpg";

export const DEFAULT_THEME_COLORS: ThemeColors = {
  primary: "#0b132b",
  primaryHover: "#162244",
  accent: "#2563eb",
  accentHover: "#1d4ed8",
  background: "#ffffff",
  surface: "#f4f6fa",
  border: "#e2e8f0",
  textPrimary: "#0b132b",
  textMuted: "#475569",
  textOnPrimary: "#ffffff",
};

export const DEFAULT_SITE_COPY: SiteCopy = {
  nav: {
    home: "Beranda",
    about: "Tentang",
    leadership: "Kepengurusan",
    programs: "Program Kerja",
    gallery: "Galeri",
    contact: "Kontak",
  },
  hero: {
    badgePrefix: "Periode Kepengurusan",
    tagline:
      "Wadah Aspirasi, Kepemimpinan, dan Karya Pelajar SMK Negeri 1 Cianjur",
    description:
      "ZIEBAZOKA merupakan identitas resmi Organisasi Siswa Intra Sekolah (OSIS) dan Majelis Permusyawaratan Kelas (MPK) SMK Negeri 1 Cianjur. Kami hadir sebagai ruang kolaborasi, pengawasan aspirasi, dan penggerak kegiatan positif seluruh peserta didik.",
    primaryCtaLabel: "Lihat Kepengurusan",
    secondaryCtaLabel: "Profil & Visi-Misi",
    photoCaption: "Pengurus OSIS & MPK SMK Negeri 1 Cianjur",
  },
  homeSections: {
    showDualBody: true,
    showCommissions: true,
    showPrograms: true,
    showGallery: true,
    showContactBanner: true,
    dualBodyEyebrow: "Struktur Organisasi",
    dualBodyTitle: "Sinergi MPK & OSIS SMK Negeri 1 Cianjur",
    dualBodyDescription:
      "Dua badan organisasi pelajar yang berjalan berdampingan untuk menampung aspirasi, mengawasi pelaksanaan program, dan menggerakkan kegiatan kesiswaan.",
    mpkCardEyebrow: "Badan Legislatif & Pengawas",
    mpkCardTitle: "Majelis Permusyawaratan Kelas (MPK)",
    mpkCardDescription:
      "Menyalurkan aspirasi seluruh perwakilan kelas, menetapkan garis besar program, serta melakukan pengawasan terhadap kinerja OSIS melalui Komisi-Komisi.",
    osisCardEyebrow: "Badan Eksekutif & Pelaksana",
    osisCardTitle: "Organisasi Siswa Intra Sekolah (OSIS)",
    osisCardDescription:
      "Merancang dan menjalankan program kerja kesiswaan di bawah pembinaan sekolah melalui Seksi Bidang yang mencakup keimanan, karakter, prestasi, seni budaya, hingga teknologi.",
    commissionsEyebrow: "Komisi MPK",
    commissionsTitle: "Pembagian Pengawasan Komisi",
    commissionsDescription:
      "Setiap komisi MPK membawahi dan bersinergi langsung dengan seksi bidang OSIS sesuai rumpun kerjanya.",
    programsEyebrow: "Agenda & Inisiatif",
    programsTitle: "Program Kerja",
    galleryEyebrow: "Dokumentasi",
    galleryTitle: "Galeri Kegiatan",
    contactBannerEyebrow: "Terhubung dengan ZIEBAZOKA",
    contactBannerTitle:
      "Punya pertanyaan, kolaborasi, atau informasi kegiatan?",
    contactBannerDescription:
      "Hubungi kanal resmi OSIS & MPK SMK Negeri 1 Cianjur atau pantau pengumuman terbaru di media sosial resmi kami.",
    contactBannerCtaLabel: "Halaman Kontak",
  },
  about: {
    eyebrow: "Profil Organisasi",
    titlePrefix: "Mengenal",
    visionMissionEyebrow: "Arah Gerak",
    visionMissionTitle: "Visi & Misi",
    visionMissionDescription:
      "Landasan tujuan dan langkah strategis yang menjadi kompas seluruh program kerja OSIS dan MPK SMK Negeri 1 Cianjur.",
    visionMissionEmptyTitle: "Visi & Misi Segera Dipublikasikan",
    visionMissionEmptyDescription:
      "Naskah resmi Visi dan Misi periode ini sedang dalam tahap finalisasi dan akan ditampilkan di halaman ini segera setelah disahkan.",
    rolesEyebrow: "Tata Kelola",
    rolesTitle: "Peran & Fungsi MPK dan OSIS",
    rolesDescription:
      "Pembagian wewenang yang jelas menjaga keseimbangan antara penyaluran aspirasi siswa dan eksekusi program sekolah.",
    mpkRoleTitle: "Majelis Permusyawaratan Kelas (MPK)",
    mpkRolePoints: [
      "Menampung dan menyalurkan aspirasi seluruh perwakilan kelas di SMK Negeri 1 Cianjur.",
      "Mengawasi, mengevaluasi, dan memberi masukan atas pelaksanaan program kerja OSIS melalui Komisi-Komisi.",
      "Menjaga tata tertib organisasi serta ketetapan musyawarah siswa.",
    ],
    osisRoleTitle: "Organisasi Siswa Intra Sekolah (OSIS)",
    osisRolePoints: [
      "Merancang dan melaksanakan program kerja kesiswaan sesuai arah pembinaan sekolah.",
      "Mengoordinasikan kegiatan lintas minat, bakat, keagamaan, karakter, budaya, dan teknologi melalui Seksi Bidang.",
      "Menjadi jembatan kolaborasi aktif antara siswa, ekstrakurikuler, dan pihak sekolah.",
    ],
    sekbidEyebrow: "Ruang Lingkup OSIS",
    sekbidTitle: "Seksi Bidang OSIS",
    sekbidDescription:
      "Bidang pembinaan resmi yang menjadi motor penggerak kegiatan peserta didik di SMK Negeri 1 Cianjur.",
  },
  leadership: {
    eyebrow: "Struktur Organisasi",
    titlePrefix: "Kepengurusan",
    description:
      "Susunan resmi Pengurus Inti, Komisi Majelis Permusyawaratan Kelas (MPK), serta Seksi Bidang OSIS SMK Negeri 1 Cianjur.",
    bphMpkTitle: "Pengurus Inti MPK",
    commissionsTitle: "Komisi MPK",
    commissionsDescription:
      "Setiap komisi memiliki koordinator dan anggota yang bertugas mengawasi serta mendampingi seksi bidang OSIS sesuai rumpunnya.",
    bphOsisTitle: "Pengurus Inti OSIS",
    bphOsisEmptyTitle: "Susunan Pengurus Inti OSIS Menyusul",
    bphOsisEmptyDescription:
      "Daftar nama Pengurus Inti OSIS SMK Negeri 1 Cianjur untuk periode ini sedang dalam tahap pembaruan data resmi.",
    sekbidTitle: "Seksi Bidang OSIS",
    sekbidDescription:
      "Daftar Seksi Bidang resmi OSIS SMK Negeri 1 Cianjur beserta koordinator dan anggotanya.",
  },
  programs: {
    eyebrow: "Agenda Organisasi",
    titlePrefix: "Program Kerja",
    description:
      "Rangkaian kegiatan, pembiasaan karakter, kompetisi, dan inisiatif siswa yang dijalankan oleh OSIS serta diawasi oleh MPK SMK Negeri 1 Cianjur.",
    emptyTitle: "Program Kerja Sedang Dalam Tahap Penyusunan",
    emptyDescription:
      "Seluruh agenda program kerja resmi OSIS dan MPK untuk periode ini akan ditampilkan di halaman ini segera setelah disahkan melalui Rapat Kerja.",
    sekbidRefEyebrow: "Ruang Lingkup Program",
    sekbidRefTitle: "Seksi Bidang Pelaksana Program",
    sekbidRefDescription:
      "Setiap program kerja OSIS dikelompokkan ke dalam bidang pembinaan resmi di bawah pengawasan Komisi MPK.",
  },
  gallery: {
    eyebrow: "Dokumentasi",
    title: "Galeri Kegiatan ZIEBAZOKA",
    description:
      "Rekam jejak visual kegiatan, rapat kerja, peringatan hari besar, dan kolaborasi siswa SMK Negeri 1 Cianjur.",
    emptyTitle: "Galeri Periode Ini Segera Hadir",
    emptyDescription:
      "Foto dokumentasi kegiatan resmi OSIS dan MPK untuk periode ini akan dipublikasikan di sini. Sementara itu, lihat momen terbaru di media sosial resmi kami.",
  },
  contact: {
    eyebrow: "Kanal Resmi",
    title: "Hubungi OSIS & MPK SMKN 1 Cianjur",
    description:
      "Untuk kebutuhan informasi kegiatan, kolaborasi antar sekolah, maupun koordinasi organisasi, silakan hubungi kanal resmi kami di bawah ini.",
    socialCardEyebrow: "Media Sosial Resmi",
    socialCardTitle: "Ikuti Pembaruan Harian",
    socialCardDescription:
      "Pengumuman resmi, dokumentasi acara, dan informasi kesiswaan dipublikasikan secara berkala melalui akun resmi kami.",
    secretariatTitle: "Lokasi Sekolah",
    hoursTitle: "Jam Operasional Sekolah",
    hoursNote:
      "Koordinasi tatap muka mengikuti jadwal kegiatan belajar mengajar sekolah.",
    mailTitle: "Surat-Menyurat & Kerja Sama",
    mailFallbackNote:
      "Untuk pengiriman undangan atau permohonan kerja sama dapat dikoordinasikan melalui Direct Message Instagram resmi kami atau langsung ke lingkungan SMK Negeri 1 Cianjur.",
  },
  footer: {
    copyrightText:
      "ZIEBAZOKA — OSIS & MPK SMK Negeri 1 Cianjur. Seluruh hak cipta dilindungi.",
    creditText: "Dikelola oleh Komisi E MPK & Sekbid 9 TIK OSIS",
  },
};

export const DEFAULT_SITE_CONTACT: SiteContact = {
  address: "Jl. Siliwangi No. 41, Sawah Gede, Kec. Cianjur",
  city: "Kabupaten Cianjur, Jawa Barat",
  email: null,
  operationalHours: "Senin – Jumat, 07.00 – 15.30 WIB",
  socials: [
    {
      platform: "Instagram",
      handle: "@ziebazoka",
      url: "https://instagram.com/ziebazoka",
    },
  ],
};

export const DEFAULT_SITE_SETTINGS: SiteSettingsInput = {
  orgName: "ZIEBAZOKA",
  orgFullName: "OSIS & MPK SMK Negeri 1 Cianjur",
  schoolName: "SMK Negeri 1 Cianjur",
  schoolAlias: "SMAKZIE",
  logoUrl: FIXED_LOGOS.ziebazoka,
  themeColors: DEFAULT_THEME_COLORS,
  copy: DEFAULT_SITE_COPY,
  contact: DEFAULT_SITE_CONTACT,
};
