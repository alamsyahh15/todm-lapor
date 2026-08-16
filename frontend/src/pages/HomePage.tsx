import React, { useState } from 'react';
import { ShieldCheck, Search, ArrowRight, MapPin, Lock, Star, Database, FileEdit } from 'lucide-react';
import { InteractiveMap } from '../components/InteractiveMap';

interface HomePageProps {
  onNavigate: (tab: 'home' | 'create' | 'map' | 'track' | 'export' | 'stats' | 'agency', ticket?: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const [quickTicket, setQuickTicket] = useState('');

  const sampleTickets = [
    { code: 'TKT-20260810-PU001', label: 'Infrastruktur (Selesai)' },
    { code: 'TKT-20260812-DKI002', label: 'Lingkungan (Privat)' },
    { code: 'TKT-20260805-KES004', label: 'Eskalasi SLA' },
  ];

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTicket.trim()) return;
    onNavigate('track', quickTicket.trim());
  };

  return (
    <div className="space-y-16 pb-12">

      {/* Hero Section */}
      <section className="relative pt-12 pb-16 overflow-hidden">

        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-emerald-500/15 via-teal-500/10 to-cyan-500/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-8">

          {/* Badge */}
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-slate-900/90 border border-emerald-500/30 text-emerald-400 text-xs font-semibold shadow-lg shadow-emerald-500/10">
            <ShieldCheck className="w-4 h-4" />
            <span>Portal Resmi Transparansi & Data Terbuka Pengaduan SPBE</span>
          </div>

          {/* Headline */}
          <div className="max-w-4xl mx-auto space-y-4">
            <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-tight">
              Layanan Aspirasi & Pengaduan Online Rakyat{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
                Transparansi Real-Time
              </span>
            </h1>
            <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Menghubungkan masyarakat secara langsung dengan instansi pemerintah penanggung jawab. Setiap laporan diproses dengan batas SLA 3 hari kerja dan wajib dipublikasikan bukti penyelesaiannya.
            </p>
          </div>

          {/* CTA Button Group */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <button
              onClick={() => onNavigate('create')}
              className="w-full sm:w-auto bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 text-slate-950 font-extrabold px-8 py-4 rounded-2xl text-sm transition-all shadow-xl shadow-emerald-500/25 flex items-center justify-center space-x-2.5 transform hover:-translate-y-0.5"
            >
              <FileEdit className="w-5 h-5" />
              <span>Buat Laporan Pengaduan Baru</span>
            </button>

            <button
              onClick={() => onNavigate('map')}
              className="w-full sm:w-auto bg-slate-900/90 hover:bg-slate-800 text-slate-200 font-bold px-8 py-4 rounded-2xl text-sm transition-all border border-slate-700/80 shadow-lg flex items-center justify-center space-x-2"
            >
              <MapPin className="w-5 h-5 text-emerald-400" />
              <span>Jelajahi Peta Sebaran</span>
            </button>
          </div>

          {/* Hero Instant Ticket Search Box */}
          <div className="max-w-2xl mx-auto pt-6">
            <div className="bg-slate-900/90 backdrop-blur-xl p-3 sm:p-4 rounded-3xl border border-slate-800 shadow-2xl space-y-3">
              <form onSubmit={handleQuickSearch} className="flex items-center gap-2">
                <Search className="w-5 h-5 text-slate-400 ml-3 shrink-0" />
                <input
                  type="text"
                  value={quickTicket}
                  onChange={(e) => setQuickTicket(e.target.value)}
                  placeholder="Masukkan Nomor Tiket (Contoh: TKT-20260810-PU001)"
                  className="w-full bg-transparent text-white placeholder-slate-500 text-sm focus:outline-none py-2"
                />
                <button
                  type="submit"
                  className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-6 py-3 rounded-2xl text-xs uppercase tracking-wider shadow-lg shadow-emerald-500/20 shrink-0"
                >
                  Lacak Tiket
                </button>
              </form>

              {/* Sample Ticket Chips */}
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1 border-t border-slate-800/80">
                <span className="text-[11px] text-slate-500 font-medium">Contoh Tiket Demo:</span>
                {sampleTickets.map((s) => (
                  <button
                    key={s.code}
                    onClick={() => onNavigate('track', s.code)}
                    className="text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-emerald-400 px-2.5 py-1 rounded-lg border border-slate-700 font-mono transition-colors"
                  >
                    {s.code}
                  </button>
                ))}
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Metrics Counter Bar */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-900/70 backdrop-blur-xl p-6 rounded-3xl border border-slate-800/80 shadow-2xl">

          <div className="space-y-1 text-center border-r border-slate-800/80 last:border-0">
            <div className="text-3xl sm:text-4xl font-black text-white font-mono">100%</div>
            <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Transparansi Publik</div>
          </div>

          <div className="space-y-1 text-center border-r border-slate-800/80 last:border-0">
            <div className="text-3xl sm:text-4xl font-black text-emerald-400 font-mono">3 Hari</div>
            <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Batas Waktu SLA</div>
          </div>

          <div className="space-y-1 text-center border-r border-slate-800/80 last:border-0">
            <div className="text-3xl sm:text-4xl font-black text-teal-400 font-mono">4.8 / 5</div>
            <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Indeks Kepuasan Publik</div>
          </div>

          <div className="space-y-1 text-center last:border-0">
            <div className="text-3xl sm:text-4xl font-black text-cyan-400 font-mono">Open Data</div>
            <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Cursor Streaming</div>
          </div>

        </div>
      </section>

      {/* Embedded Geo-Spatial Map Preview Section */}
      <section className="max-w-7xl mx-auto px-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-2xl font-black text-white">Peta Sebaran Laporan Nasional</h2>
            <p className="text-xs text-slate-400">Pantau lokasi geografis pengaduan masyarakat yang terverifikasi di seluruh wilayah Indonesia</p>
          </div>

          <button
            onClick={() => onNavigate('map')}
            className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center space-x-1"
          >
            <span>Lihat Peta Penuh</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <InteractiveMap onSelectTicket={(ticket) => onNavigate('track', ticket)} />
      </section>

      {/* 4-Step Transparent Workflow Guarantee */}
      <section className="max-w-7xl mx-auto px-4 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            Alur Penanganan Laporan Transparan
          </span>
          <h2 className="text-3xl font-black text-white">Bagaimana Pengaduan Anda Diproses?</h2>
          <p className="text-xs text-slate-400">Setiap tahap dipantau secara otomatis oleh sistem dengan integrasi notifikasi dan pengawasan eskalasi SLA.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

          <div className="bg-slate-900/80 p-6 rounded-3xl border border-slate-800 space-y-3 relative">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-extrabold text-sm border border-emerald-500/30">1</div>
            <h3 className="text-base font-bold text-white">Tulis Laporan</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Masyarakat mengisi form pengaduan lengkap dengan deskripsi, kategori instansi, titik lokasi geo, serta opsi privasi identitas.
            </p>
          </div>

          <div className="bg-slate-900/80 p-6 rounded-3xl border border-slate-800 space-y-3 relative">
            <div className="w-10 h-10 rounded-2xl bg-teal-500/20 text-teal-400 flex items-center justify-center font-bold text-sm border border-teal-500/30">2</div>
            <h3 className="text-base font-bold text-white">Verifikasi & Disposisi</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Sistem memverifikasi format data dan langsung meneruskan tiket pengaduan ke dashboard Admin Instansi penanggung jawab.
            </p>
          </div>

          <div className="bg-slate-900/80 p-6 rounded-3xl border border-slate-800 space-y-3 relative">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center font-bold text-sm border border-rose-500/30">3</div>
            <h3 className="text-base font-bold text-white">SLA 3 Hari Kerja</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Jika laporan tidak ditindaklanjuti lebih dari 3 hari kerja, sistem otomatis mengekalasi status ke KemenPAN-RB.
            </p>
          </div>

          <div className="bg-slate-900/80 p-6 rounded-3xl border border-slate-800 space-y-3 relative">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold text-sm border border-cyan-500/30">4</div>
            <h3 className="text-base font-bold text-white">Bukti Terpublikasi</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Instansi mengunggah berkas foto/dokumen penyelesaian ke Public Storage lokal yang dapat diakses dan dinilai masyarakat.
            </p>
          </div>

        </div>
      </section>

      {/* Feature Showcase Cards */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          <div className="bg-slate-900/80 p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-4">
            <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-2xl w-max border border-emerald-500/20">
              <Database className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Open Data Export Engine</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Dukung analisis data publik dengan pengunduhan dataset berformat CSV, JSON, XLSX, dan PDF rekapitulasi menggunakan streaming generator anti-timeout.
            </p>
            <button
              onClick={() => onNavigate('export')}
              className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center space-x-1"
            >
              <span>Buka Open Data</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="bg-slate-900/80 p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-4">
            <div className="p-3 bg-amber-500/10 text-amber-400 rounded-2xl w-max border border-amber-500/20">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Proteksi Privasi Pelapor</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Perlindungan identitas bagi pelapor yang memilih opsi rahasia. Nama dan alamat email otomatis disamarkan dari pelacakan umum.
            </p>
            <button
              onClick={() => onNavigate('track', 'TKT-20260812-DKI002')}
              className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center space-x-1"
            >
              <span>Lihat Contoh Laporan Privat</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="bg-slate-900/80 p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-4">
            <div className="p-3 bg-teal-500/10 text-teal-400 rounded-2xl w-max border border-teal-500/20">
              <Star className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Penilaian Kepuasan Masyarakat</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Mendorong akuntabilitas instansi dengan fitur ulasan bintang 1-5 bagi laporan yang telah berstatus selesai.
            </p>
            <button
              onClick={() => onNavigate('stats')}
              className="text-xs font-bold text-teal-400 hover:text-teal-300 flex items-center space-x-1"
            >
              <span>Lihat Indeks Kepuasan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>
      </section>

      {/* CTA Footer Banner */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-gradient-to-r from-emerald-950/60 via-slate-900 to-teal-950/60 p-8 sm:p-12 rounded-3xl border border-emerald-500/30 text-center space-y-6 shadow-2xl relative overflow-hidden">
          <h2 className="text-3xl font-black text-white">Mari Bersama Wujudkan Pelayanan Publik yang Transparan!</h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
            Laporkan setiap permasalahan infrastruktur, kesehatan, atau lingkungan di sekitar Anda secara langsung.
          </p>
          <button
            onClick={() => onNavigate('create')}
            className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-8 py-3.5 rounded-2xl text-sm transition-all shadow-xl shadow-emerald-500/20 inline-flex items-center space-x-2"
          >
            <FileEdit className="w-4 h-4" />
            <span>Buat Laporan Pengaduan Sekarang</span>
          </button>
        </div>
      </section>

    </div>
  );
};
