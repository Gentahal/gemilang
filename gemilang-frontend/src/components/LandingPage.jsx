import {
  ArrowRight,
  FolderKanban,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Clock,
  Calendar,
} from "lucide-react";

const FEATURES = [
  {
    icon: FolderKanban,
    title: "Proyek & Progres Otomatis",
    description:
      "Status, tenggat waktu, dan persentase penyelesaian terhitung otomatis dari tugas aktif di setiap proyek.",
  },
  {
    icon: CheckCircle2,
    title: "Papan Kanban yang Ringkas",
    description:
      "Kelola tugas lintas kolom To Do, In Progress, Review, dan Done dengan drag-and-drop atau satu klik.",
  },
  {
    icon: Sparkles,
    title: "Asisten AI yang Transparan",
    description:
      "Susun draf tugas dan ringkasan kondisi proyek berbasis Groq LLM. Semua draf ditinjau dulu sebelum disimpan.",
  },
  {
    icon: ShieldCheck,
    title: "Aktivitas & Akses Terkontrol",
    description:
      "Setiap pembaruan proyek dan tugas tercatat kronologis dengan sesi autentikasi JWT untuk seluruh tim.",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Buat akun & proyek",
    desc: "Daftar dalam hitungan detik, tentukan ruang lingkup, status awal, dan tenggat proyek Anda.",
  },
  {
    num: "02",
    title: "Rinci tugas dengan cepat",
    desc: "Tambahkan tugas manual atau minta Asisten AI menyusun draf langkah kerja yang siap dipilih.",
  },
  {
    num: "03",
    title: "Pantau hingga tuntas",
    desc: "Pindahkan progres di Kanban, cek tenggat terdekat, dan lihat ringkasan proyek secara real-time.",
  },
];

export default function LandingPage({ onNavigate }) {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-slate-900 flex flex-col">
      {/* Minimal Sticky Navigation */}
      <header className="sticky top-0 z-30 bg-[#FAFAFA]/85 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate("/")}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <img
              src="/images/logo/logo-96.jpeg"
              alt="GEMILANG"
              width={30}
              height={30}
              fetchPriority="high"
              decoding="async"
              className="w-7 h-7 rounded-lg object-cover ring-1 ring-slate-200"
            />
            <span className="text-[15px] font-semibold tracking-[-0.02em] text-slate-900">
              GEMILANG
            </span>
          </button>

          <nav
            aria-label="Navigasi beranda"
            className="hidden md:flex items-center gap-7 text-[13.5px] font-medium text-slate-500"
          >
            <a
              href="#fitur"
              className="hover:text-slate-900 transition-colors"
            >
              Fitur
            </a>
            <a
              href="#cara-kerja"
              className="hover:text-slate-900 transition-colors"
            >
              Cara Kerja
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate("/login")}
              className="h-9 px-3.5 rounded-lg text-[13px] font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 transition-colors cursor-pointer"
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => onNavigate("/register")}
              className="h-9 px-4 rounded-lg bg-slate-900 text-white text-[13px] font-medium hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Daftar
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-5xl mx-auto px-5 sm:px-8 pt-16 sm:pt-24 pb-16">
          <div className="max-w-2xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-200/90 text-xs font-medium text-slate-600 shadow-card mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
              <span>Gerbang Manajemen &amp; Integrasi Langkah Kerja</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] text-slate-900 leading-[1.12]">
              Kelola proyek, Kanban, dan progres tim dalam satu ruang kerja.
            </h1>

            <p className="mt-5 text-base sm:text-[17px] text-slate-500 leading-relaxed max-w-xl mx-auto">
              GEMILANG menyatukan manajemen proyek, papan tugas, riwayat
              aktivitas, dan asisten AI agar tim fokus menyelesaikan pekerjaan
              tanpa distraksi.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate("/register")}
                className="w-full sm:w-auto h-11 px-6 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 active:scale-[0.99] transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Mulai Gratis</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate("/login")}
                className="w-full sm:w-auto h-11 px-6 rounded-xl bg-white border border-slate-200/90 text-slate-700 text-sm font-medium hover:bg-slate-50 hover:border-slate-300 transition-colors cursor-pointer"
              >
                Masuk ke Akun
              </button>
            </div>
          </div>

          {/* Clean Architectural Workspace Preview */}
          <div className="mt-14 sm:mt-16 rounded-2xl border border-slate-200/90 bg-white shadow-popover overflow-hidden">
            {/* Window Top Chrome */}
            <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                <span className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                <span className="w-2.5 h-2.5 rounded-full bg-slate-200" />
              </div>
              <span className="text-[11px] font-medium text-slate-400">
                GEMILANG · Ruang Kerja Proyek
              </span>
              <span className="w-10" />
            </div>

            {/* Preview Body */}
            <div className="p-5 sm:p-6 bg-[#F8F9FB]">
              {/* Top Mini Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
                {[
                  { label: "Proyek Aktif", value: "4", sub: "1 selesai bulan ini" },
                  { label: "Tugas Selesai", value: "72%", sub: "18 dari 25 tugas" },
                  { label: "Sedang Berjalan", value: "5", sub: "2 menunggu review" },
                  { label: "Tenggat Dekat", value: "2", sub: "Dalam 7 hari" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl bg-white border border-slate-200/80 p-3.5"
                  >
                    <p className="text-[11px] text-slate-500">{stat.label}</p>
                    <p className="text-lg font-semibold text-slate-900 mt-1 tabular-nums">
                      {stat.value}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {stat.sub}
                    </p>
                  </div>
                ))}
              </div>

              {/* Mini Kanban Columns */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {[
                  {
                    col: "To Do",
                    dot: "bg-slate-400",
                    cards: [
                      {
                        title: "Susun dokumentasi endpoint REST API",
                        priority: "Medium",
                        pCls: "bg-amber-50 text-amber-800 border-amber-200/70",
                        date: "28 Des",
                      },
                      {
                        title: "Audit responsivitas tampilan mobile",
                        priority: "Low",
                        pCls: "bg-slate-100 text-slate-600 border-slate-200/70",
                        date: "30 Des",
                      },
                    ],
                  },
                  {
                    col: "In Progress",
                    dot: "bg-blue-500",
                    cards: [
                      {
                        title: "Integrasi autentikasi JWT & proteksi rute",
                        priority: "Urgent",
                        pCls: "bg-rose-50 text-rose-700 border-rose-200/80",
                        date: "Besok",
                      },
                      {
                        title: "Sinkronisasi draf tugas Asisten AI",
                        priority: "High",
                        pCls: "bg-orange-50 text-orange-700 border-orange-200/70",
                        date: "26 Des",
                      },
                    ],
                  },
                  {
                    col: "Done",
                    dot: "bg-emerald-500",
                    cards: [
                      {
                        title: "Migrasi skema PostgreSQL production",
                        priority: "High",
                        pCls: "bg-orange-50 text-orange-700 border-orange-200/70",
                        date: "Selesai",
                      },
                    ],
                  },
                ].map((column) => (
                  <div
                    key={column.col}
                    className="rounded-xl bg-slate-100/70 border border-slate-200/70 p-3 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between px-1 pb-0.5">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${column.dot}`}
                        />
                        {column.col}
                      </span>
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        {column.cards.length}
                      </span>
                    </div>
                    {column.cards.map((card) => (
                      <div
                        key={card.title}
                        className="rounded-lg bg-white border border-slate-200/80 p-3 shadow-card"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-medium border ${card.pCls}`}
                          >
                            {card.priority}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
                            <Calendar className="w-2.5 h-2.5" />
                            {card.date}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-slate-800 leading-snug">
                          {card.title}
                        </p>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Core Features */}
        <section
          id="fitur"
          className="border-t border-slate-200/70 bg-white py-16 sm:py-20"
        >
          <div className="max-w-5xl mx-auto px-5 sm:px-8">
            <div className="max-w-lg">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Fitur Utama
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-slate-900">
                Dirancang ringkas agar tim langsung produktif.
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="rounded-xl border border-slate-200/80 bg-[#FAFAFA]/60 p-6 hover:border-slate-300 transition-colors"
                  >
                    <div className="w-9 h-9 rounded-lg bg-white border border-slate-200/80 text-slate-800 flex items-center justify-center shadow-card">
                      <Icon className="w-4 h-4 text-indigo-600" />
                    </div>
                    <h3 className="mt-4 text-[15px] font-semibold text-slate-900">
                      {feat.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-500 leading-relaxed">
                      {feat.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="cara-kerja"
          className="border-t border-slate-200/70 bg-[#FAFAFA] py-16 sm:py-20"
        >
          <div className="max-w-5xl mx-auto px-5 sm:px-8">
            <div className="max-w-lg">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Cara Kerja
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-slate-900">
                Tiga langkah sederhana dari rencana ke eksekusi.
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {STEPS.map((step) => (
                <div
                  key={step.num}
                  className="rounded-xl bg-white border border-slate-200/80 p-6 shadow-card"
                >
                  <span className="text-xs font-semibold text-indigo-600 tabular-nums">
                    {step.num}
                  </span>
                  <h3 className="mt-2.5 text-[15px] font-semibold text-slate-900">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-500 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>

            {/* Bottom CTA */}
            <div className="mt-14 rounded-2xl bg-slate-900 text-white px-6 sm:px-10 py-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h3 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em]">
                  Siap mengelola proyek tim Anda lebih terstruktur?
                </h3>
                <p className="mt-1.5 text-sm text-slate-300 max-w-lg">
                  Masuk ke ruang kerja Anda atau buat akun baru sekarang untuk
                  mulai menggunakan papan Kanban dan Asisten AI.
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigate("/register")}
                  className="h-10 px-5 rounded-xl bg-white text-slate-900 text-sm font-medium hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Buat Akun
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("/login")}
                  className="h-10 px-5 rounded-xl border border-slate-700 text-slate-200 text-sm font-medium hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Masuk
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-slate-200/70 bg-white">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>
              GEMILANG · Gerbang Manajemen dan Integrasi Langkah Kerja
            </span>
          </div>
          <span>© 2026 GEMILANG</span>
        </div>
      </footer>
    </div>
  );
}
