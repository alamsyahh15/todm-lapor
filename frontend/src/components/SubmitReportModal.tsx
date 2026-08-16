import React, { useState, useEffect } from 'react';
import type { Instansi } from '../types';
import { apiService } from '../services/api';
import { X, Send, Lock, ShieldCheck } from 'lucide-react';

interface SubmitReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (ticketNumber: string) => void;
}

export const SubmitReportModal: React.FC<SubmitReportModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [instansiList, setInstansiList] = useState<Instansi[]>([]);
  const [instansiId, setInstansiId] = useState<number>(1);
  const [judul, setJudul] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [kategori, setKategori] = useState('Infrastruktur');
  const [latitude, setLatitude] = useState('-6.2088');
  const [longitude, setLongitude] = useState('106.8456');
  const [isPrivate, setIsPrivate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      apiService.getInstansiList().then(setInstansiList).catch(console.error);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const created = await apiService.createReport({
        instansi_id: Number(instansiId),
        judul,
        deskripsi,
        kategori,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        is_private: isPrivate,
      });

      onSuccess(created.nomor_tiket);
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal mengirim laporan. Periksa kelengkapan form.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="glass-panel w-full max-w-2xl rounded-3xl p-6 sm:p-8 border border-slate-700 shadow-2xl space-y-6 relative my-8">
        
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1">
          <h3 className="text-xl font-extrabold text-white">Buat Laporan Pengaduan Baru</h3>
          <p className="text-xs text-slate-400">Sampaikan aduan atau aspirasi Anda secara terbuka dan terpantau oleh publik.</p>
        </div>

        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">Instansi Tujuan</label>
              <select
                value={instansiId}
                onChange={(e) => setInstansiId(Number(e.target.value))}
                className="w-full bg-slate-950 text-white rounded-xl border border-slate-700 p-3 text-xs focus:outline-none focus:border-emerald-500"
              >
                {instansiList.map((inst) => (
                  <option key={inst.id} value={inst.id}>
                    {inst.nama || inst.nama_instansi}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">Kategori Pengaduan</label>
              <select
                value={kategori}
                onChange={(e) => setKategori(e.target.value)}
                className="w-full bg-slate-950 text-white rounded-xl border border-slate-700 p-3 text-xs focus:outline-none focus:border-emerald-500"
              >
                <option value="Infrastruktur">Infrastruktur</option>
                <option value="Lingkungan">Lingkungan & Sanitasi</option>
                <option value="Kesehatan">Kesehatan</option>
                <option value="Pendidikan">Pendidikan</option>
                <option value="Transportasi">Transportasi & PJU</option>
                <option value="Pelayanan Publik">Pelayanan Publik</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">Judul Laporan Singkat</label>
            <input
              type="text"
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              placeholder="Contoh: Perbaikan Jalan Berlubang di Dekat Pasar..."
              required
              className="w-full bg-slate-950 text-white rounded-xl border border-slate-700 p-3 text-xs focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">Uraian Pengaduan Lengkap</label>
            <textarea
              rows={4}
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              placeholder="Jelaskan detail permasalahan, titik lokasi spesifik, dan kronologi kejadian..."
              required
              minLength={20}
              className="w-full bg-slate-950 text-white rounded-xl border border-slate-700 p-3 text-xs focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">Latitude</label>
              <input
                type="text"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                required
                className="w-full bg-slate-950 text-white rounded-xl border border-slate-700 p-2.5 text-xs font-mono focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">Longitude</label>
              <input
                type="text"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                required
                className="w-full bg-slate-950 text-white rounded-xl border border-slate-700 p-2.5 text-xs font-mono focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Privacy Toggle Switch */}
          <div className="p-3.5 bg-slate-900 rounded-2xl border border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {isPrivate ? <Lock className="w-5 h-5 text-amber-400" /> : <ShieldCheck className="w-5 h-5 text-emerald-400" />}
              <div>
                <div className="text-xs font-bold text-white">Privasi Laporan ({isPrivate ? 'Privat' : 'Publik'})</div>
                <div className="text-[11px] text-slate-400">
                  {isPrivate ? 'Nama dan identitas Anda akan dirahasiakan di hasil pencarian publik' : 'Nama pelapor akan ditampilkan secara terbuka'}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsPrivate(!isPrivate)}
              className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                isPrivate ? 'bg-amber-500 justify-end' : 'bg-slate-700 justify-start'
              }`}
            >
              <div className="w-4 h-4 rounded-full bg-slate-950 shadow-md"></div>
            </button>
          </div>

          <div className="flex justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-xs shadow-lg shadow-emerald-500/20 transition-all flex items-center space-x-2"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? 'Mengirim...' : 'Kirim Laporan'}</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
