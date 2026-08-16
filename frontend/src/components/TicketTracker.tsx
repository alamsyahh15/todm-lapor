import React, { useState, useEffect } from 'react';
import { Search, CheckCircle2, Clock, AlertTriangle, ShieldCheck, Lock, Star, Download, Building2, MapPin, Calendar, FileText } from 'lucide-react';
import type { Laporan } from '../types';
import { apiService } from '../services/api';

interface TicketTrackerProps {
  initialTicket?: string;
}

export const TicketTracker: React.FC<TicketTrackerProps> = ({ initialTicket = '' }) => {
  const [ticketNumber, setTicketNumber] = useState(initialTicket);
  const [report, setReport] = useState<Laporan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Rating state
  const [userRating, setUserRating] = useState<number>(5);
  const [userReview, setUserReview] = useState('');
  const [submittingRating, setSubmittingRating] = useState(false);
  const [ratingSuccess, setRatingSuccess] = useState(false);

  const sampleTickets = [
    { code: 'TKT-20260810-PU001', label: 'Infrastruktur (Selesai)' },
    { code: 'TKT-20260812-DKI002', label: 'Lingkungan (Privat)' },
    { code: 'TKT-20260805-KES004', label: 'Eskalasi SLA (>3 Hari)' },
  ];

  const handleSearch = async (ticketToSearch?: string) => {
    const query = ticketToSearch || ticketNumber;
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setRatingSuccess(false);

    try {
      const data = await apiService.trackReport(query.trim());
      setReport(data);
      if (data.rating) {
        setUserRating(data.rating.rating);
        setUserReview(data.rating.review || '');
      }
    } catch (err: any) {
      setReport(null);
      setError(err.response?.data?.message || 'Nomor tiket tidak ditemukan dalam database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialTicket) {
      setTicketNumber(initialTicket);
      handleSearch(initialTicket);
    }
  }, [initialTicket]);

  const handleRatingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!report) return;

    setSubmittingRating(true);
    try {
      await apiService.submitRating(report.nomor_tiket, userRating, userReview);
      setRatingSuccess(true);
      // Refresh report data
      const updated = await apiService.trackReport(report.nomor_tiket);
      setReport(updated);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal menyimpan ulasan.');
    } finally {
      setSubmittingRating(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Selesai':
        return (
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>SELESAI (SOLVED)</span>
          </span>
        );
      case 'Proses':
        return (
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">
            <Clock className="w-3.5 h-3.5" />
            <span>DALAM PROSES</span>
          </span>
        );
      case 'Eskalasi':
        return (
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>ESKALASI SLA</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-500/10 text-blue-400 border border-blue-500/30">
            <Clock className="w-3.5 h-3.5" />
            <span>PENDING</span>
          </span>
        );
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">

      {/* Header Search Section */}
      <div className="glass-panel rounded-3xl p-8 border border-slate-700/80 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>

        <div className="text-center max-w-2xl mx-auto space-y-3 mb-8">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Sistem Pelacakan Publik Real-Time (M-001)</span>
          </div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">
            Lacak Status & Galeri Bukti Laporan
          </h2>
          <p className="text-sm text-slate-400">
            Masukkan kode tiket laporan Anda untuk memantau progres penanganan, riwayat eskalasi SLA, dan mengunduh bukti fisik penyelesaian.
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-xl mx-auto">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSearch();
            }}
            className="flex items-center gap-2 bg-slate-900/90 p-2 rounded-2xl border border-slate-700 focus-within:border-emerald-500 transition-all shadow-inner"
          >
            <Search className="w-5 h-5 text-slate-400 ml-3 shrink-0" />
            <input
              type="text"
              value={ticketNumber}
              onChange={(e) => setTicketNumber(e.target.value)}
              placeholder="Contoh: TKT-20260810-PU001"
              className="w-full bg-transparent text-white placeholder-slate-500 text-sm focus:outline-none py-2"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-sm transition-all shadow-md shadow-emerald-500/20 shrink-0"
            >
              {loading ? 'Memuat...' : 'Lacak Tiket'}
            </button>
          </form>

          {/* Quick sample chips */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
            <span className="text-xs text-slate-500 font-medium">Contoh Tiket Demo:</span>
            {sampleTickets.map((sample) => (
              <button
                key={sample.code}
                type="button"
                onClick={() => {
                  setTicketNumber(sample.code);
                  handleSearch(sample.code);
                }}
                className="text-xs bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-emerald-400 px-3 py-1 rounded-lg border border-slate-700 transition-colors font-mono"
              >
                {sample.code}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Error View */}
      {error && (
        <div className="glass-panel border-rose-500/40 bg-rose-950/20 p-6 rounded-2xl text-center space-y-2">
          <AlertTriangle className="w-8 h-8 text-rose-400 mx-auto" />
          <p className="text-rose-200 font-medium">{error}</p>
        </div>
      )}

      {/* Report Result View */}
      {report && (
        <div className="space-y-6">

          {/* Main Card */}
          <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-700/80 space-y-6">

            {/* Top Bar: Ticket & Status */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
              <div>
                <div className="flex items-center space-x-3">
                  <span className="text-2xl font-black text-white font-mono tracking-wider">{report.nomor_tiket}</span>
                  {getStatusBadge(report.status)}
                </div>
                <p className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  Dibuat pada: {new Date(report.created_at).toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short' })}
                </p>
              </div>

              {/* Privacy Badge */}
              <div className="flex items-center space-x-2 bg-slate-800/90 px-3.5 py-1.5 rounded-xl border border-slate-700">
                {report.is_private ? (
                  <>
                    <Lock className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-semibold text-amber-300">Status Privat (Identitas Dirahasiakan)</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-semibold text-emerald-300">Publik</span>
                  </>
                )}
              </div>
            </div>

            {/* Title & Description */}
            <div className="space-y-3">
              <span className="inline-block px-3 py-1 rounded-md text-xs font-bold bg-slate-800 text-teal-400 uppercase tracking-wider border border-slate-700">
                Kategori: {report.kategori}
              </span>
              <h3 className="text-xl font-bold text-white leading-snug">{report.judul}</h3>
              <p className="text-slate-300 text-sm leading-relaxed bg-slate-900/50 p-4 rounded-xl border border-slate-800/80">
                {report.deskripsi}
              </p>
            </div>

            {/* Meta Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
              <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 flex items-center space-x-3">
                <Building2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <div className="text-[11px] text-slate-400 font-medium">Instansi Penanggung Jawab</div>
                  <div className="text-xs font-bold text-white truncate">{report.instansi?.nama || '-'}</div>
                </div>
              </div>

              <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 flex items-center space-x-3">
                <MapPin className="w-5 h-5 text-teal-400 shrink-0" />
                <div>
                  <div className="text-[11px] text-slate-400 font-medium">Koordinat Lokasi</div>
                  <div className="text-xs font-mono font-bold text-white">{report.latitude}, {report.longitude}</div>
                </div>
              </div>

              <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 flex items-center space-x-3">
                <FileText className="w-5 h-5 text-cyan-400 shrink-0" />
                <div>
                  <div className="text-[11px] text-slate-400 font-medium">Identitas Pelapor</div>
                  <div className="text-xs font-bold text-white">{report.pelapor?.nama}</div>
                </div>
              </div>
            </div>

            {/* Workflow Step Timeline */}
            <div className="pt-4 border-t border-slate-800">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Riwayat Workflow & Penanganan</h4>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">

                <div className="bg-slate-900/80 p-3 rounded-xl border border-emerald-500/30 flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">1</div>
                  <div>
                    <div className="text-xs font-bold text-white">Laporan Masuk</div>
                    <div className="text-[10px] text-slate-400">Diverifikasi Sistem</div>
                  </div>
                </div>

                <div className={`p-3 rounded-xl border flex items-center space-x-3 ${report.status !== 'Pending' ? 'bg-slate-900/80 border-emerald-500/30' : 'bg-slate-900/40 border-slate-800 opacity-60'}`}>
                  <div className="w-8 h-8 rounded-full bg-teal-500/20 text-teal-400 flex items-center justify-center font-bold text-xs">2</div>
                  <div>
                    <div className="text-xs font-bold text-white">Tindak Lanjut Instansi</div>
                    <div className="text-[10px] text-slate-400">Tim Lapangan</div>
                  </div>
                </div>

                <div className={`p-3 rounded-xl border flex items-center space-x-3 ${report.status === 'Eskalasi' ? 'bg-rose-950/40 border-rose-500/50' : 'bg-slate-900/40 border-slate-800 opacity-60'}`}>
                  <div className="w-8 h-8 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center font-bold text-xs">3</div>
                  <div>
                    <div className="text-xs font-bold text-white">SLA 3 Hari Kerja</div>
                    <div className="text-[10px] text-slate-400">{report.status === 'Eskalasi' ? 'Di-eskalasi' : 'Dalam SLA'}</div>
                  </div>
                </div>

                <div className={`p-3 rounded-xl border flex items-center space-x-3 ${report.status === 'Selesai' ? 'bg-emerald-950/40 border-emerald-500/50' : 'bg-slate-900/40 border-slate-800 opacity-60'}`}>
                  <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">4</div>
                  <div>
                    <div className="text-xs font-bold text-white">Bukti Terpublikasi</div>
                    <div className="text-[10px] text-slate-400">{report.status === 'Selesai' ? 'Terverifikasi' : 'Belum Selesai'}</div>
                  </div>
                </div>

              </div>
            </div>

          </div>

          {/* Proof of Completion Section (M-002 Output) */}
          {report.proof_completion ? (
            <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-emerald-500/40 bg-gradient-to-b from-emerald-950/20 to-slate-900/80 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-emerald-500/20 rounded-xl text-emerald-400">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-lg font-extrabold text-white">Bukti Hasil Tindak Lanjut Instansi</h4>
                    <p className="text-xs text-slate-400">Disimpan secara terverifikasi pada Laravel Public Storage (`storage/app/public`)</p>
                  </div>
                </div>
                <a
                  href={report.proof_completion.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs transition-all shadow-md"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh File Bukti</span>
                </a>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                {/* Proof Image */}
                <div className="rounded-2xl overflow-hidden border border-slate-700 bg-slate-950 shadow-xl group relative">
                  <img
                    src={report.proof_completion.file_url}
                    alt="Bukti Penyelesaian"
                    className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      (e.target as HTMLElement).setAttribute('src', 'https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?auto=format&fit=crop&w=800&q=80');
                    }}
                  />
                  <div className="absolute bottom-3 left-3 right-3 bg-slate-900/90 backdrop-blur-md p-2.5 rounded-xl border border-slate-700 text-xs text-slate-300">
                    <span className="font-bold text-white">File Type:</span> {report.proof_completion.file_type} | <span className="font-bold text-white">Waktu Upload:</span> {new Date(report.proof_completion.uploaded_at).toLocaleString('id-ID')}
                  </div>
                </div>

                {/* Proof Text Details */}
                <div className="space-y-4">
                  <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Keterangan Penanganan Lapangan</span>
                    <p className="text-sm text-slate-200 leading-relaxed font-medium">
                      "{report.proof_completion.keterangan}"
                    </p>
                  </div>

                  <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-xs text-emerald-300 leading-relaxed">
                    ✔ Bukti penyelesaian di atas telah divalidasi dan terbuka secara transparan untuk publik sesuai mandat Perpres No. 95 Tahun 2018 tentang SPBE.
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-panel p-6 rounded-2xl border border-slate-800 text-center text-slate-400 text-sm">
              Belum ada berkas bukti penyelesaian yang diunggah oleh instansi penanggung jawab.
            </div>
          )}

          {/* Citizen Rating & Review Widget (M-007) */}
          {report.status === 'Selesai' && (
            <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-amber-500/30 bg-slate-900/70 space-y-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-amber-500/20 rounded-xl text-amber-400">
                  <Star className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-lg font-extrabold text-white">Penilaian Kepuasan Masyarakat</h4>
                  <p className="text-xs text-slate-400">Berikan ulasan terhadap penanganan laporan ini untuk meningkatkan transparansi dan kualitas pelayanan publik.</p>
                </div>
              </div>

              {ratingSuccess && (
                <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-xl text-emerald-400 text-sm font-semibold flex items-center space-x-2">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Terima kasih! Ulasan dan rating Anda telah berhasil dipublikasikan.</span>
                </div>
              )}

              {report.rating && !ratingSuccess ? (
                <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-2">
                  <div className="flex items-center space-x-2">
                    <div className="flex text-amber-400">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-5 h-5 ${star <= report.rating!.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-600'}`}
                        />
                      ))}
                    </div>
                    <span className="text-sm font-bold text-white">({report.rating.rating}/5 Stars)</span>
                  </div>
                  {report.rating.review && (
                    <p className="text-sm text-slate-300 italic">"{report.rating.review}"</p>
                  )}
                </div>
              ) : (
                <form onSubmit={handleRatingSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Bintang Kepuasan (1 - 5)</label>
                    <div className="flex space-x-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setUserRating(star)}
                          className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors"
                        >
                          <Star className={`w-7 h-7 ${star <= userRating ? 'fill-amber-400 text-amber-400' : 'text-slate-600'}`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Ulasan / Masukan Pelapor</label>
                    <textarea
                      rows={3}
                      value={userReview}
                      onChange={(e) => setUserReview(e.target.value)}
                      placeholder="Tuliskan pendapat Anda mengenai ketepatan dan kualitas hasil kerja..."
                      className="w-full bg-slate-950 text-white rounded-xl border border-slate-700 p-3 text-sm focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingRating}
                    className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-sm transition-all shadow-md shadow-amber-500/20"
                  >
                    {submittingRating ? 'Menyimpan...' : 'Kirim Penilaian'}
                  </button>
                </form>
              )}
            </div>
          )}

        </div>
      )}

    </div>
  );
};
