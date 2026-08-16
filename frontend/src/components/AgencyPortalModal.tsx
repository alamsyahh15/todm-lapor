import React, { useState, useEffect } from 'react';
import type { User, Laporan } from '../types';
import { apiService } from '../services/api';
import { Lock, CheckCircle2, X, Building2 } from 'lucide-react';

interface AgencyPortalModalProps {
  currentUser: User | null;
  onLoginSuccess: (user: User) => void;
  onClose?: () => void;
}

export const AgencyPortalModal: React.FC<AgencyPortalModalProps> = ({
  currentUser,
  onLoginSuccess,
}) => {
  // Login State
  const [email, setEmail] = useState('admin.pu@pu.go.id');
  const [password, setPassword] = useState('password123');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Agency Reports State
  const [reports, setReports] = useState<Laporan[]>([]);
  const [loadingReports, setLoadingReports] = useState(false);

  // Upload Resolution Modal State
  const [selectedReport, setSelectedReport] = useState<Laporan | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [keterangan, setKeterangan] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  useEffect(() => {
    if (currentUser) {
      fetchAgencyReports();
    }
  }, [currentUser]);

  const fetchAgencyReports = async () => {
    setLoadingReports(true);
    try {
      const data = await apiService.getAgencyReports();
      setReports(data.data || data);
    } catch (err) {
      console.error('Gagal mengambil laporan instansi:', err);
    } finally {
      setLoadingReports(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError(null);

    try {
      const res = await apiService.login(email, password);
      onLoginSuccess(res.user);
    } catch (err: any) {
      setLoginError(err.response?.data?.message || 'Login gagal. Periksa kembali email dan kata sandi Anda.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleResolveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReport || !file || !keterangan.trim()) {
      alert('Harap unggah berkas bukti dan tuliskan keterangan penanganan.');
      return;
    }

    setUploading(true);
    try {
      await apiService.resolveReport(selectedReport.id, file, keterangan);
      setUploadSuccess(true);
      setTimeout(() => {
        setSelectedReport(null);
        setFile(null);
        setKeterangan('');
        setUploadSuccess(false);
        fetchAgencyReports();
      }, 1500);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal mengunggah bukti penyelesaian.');
    } finally {
      setUploading(false);
    }
  };

  // If not logged in, show Login UI
  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto my-12 glass-panel rounded-3xl p-8 border border-slate-700/80 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30">
            <Lock className="w-6 h-6" />
          </div>
          <h3 className="text-2xl font-bold text-white">Portal Admin Instansi (M-008)</h3>
          <p className="text-xs text-slate-400">Masuk menggunakan kredensial Sanctum untuk mengelola pengaduan & upload bukti selesai.</p>
        </div>

        {loginError && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300">
            {loginError}
          </div>
        )}

        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">Email Kredensial</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-slate-950 text-white rounded-xl border border-slate-700 p-3 text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-slate-950 text-white rounded-xl border border-slate-700 p-3 text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-[11px] text-slate-400 space-y-1">
            <div><strong>Email Demo Instansi PU:</strong> admin.pu@pu.go.id</div>
            <div><strong>Email Demo Pemprov DKI:</strong> admin.dki@jakarta.go.id</div>
            <div><strong>Password:</strong> password123</div>
          </div>

          <button
            type="submit"
            disabled={loginLoading}
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 rounded-xl text-sm transition-all shadow-lg shadow-emerald-500/20"
          >
            {loginLoading ? 'Memverifikasi...' : 'Masuk Portal'}
          </button>
        </form>
      </div>
    );
  }

  // Logged in Admin Dashboard UI
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-700/80 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-2xl border border-emerald-500/20">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Dashboard Penanganan Instansi</h3>
              <p className="text-xs text-slate-400">Selamat datang, <strong>{currentUser.name}</strong> ({currentUser.instansi?.nama || 'Super Admin'})</p>
            </div>
          </div>

          <button
            onClick={fetchAgencyReports}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 rounded-xl border border-slate-700 transition-colors"
          >
            Segarkan Laporan
          </button>
        </div>

        {/* Reports Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900 text-slate-400 uppercase tracking-wider font-bold border-b border-slate-800">
              <tr>
                <th className="px-4 py-3">Nomor Tiket</th>
                <th className="px-4 py-3">Judul Laporan</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Status Saat Ini</th>
                <th className="px-4 py-3">Aksi Penanganan (M-002)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loadingReports ? (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-slate-500">Memuat laporan...</td>
                </tr>
              ) : reports.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-slate-500">Belum ada laporan ditugaskan.</td>
                </tr>
              ) : (
                reports.map((report) => (
                  <tr key={report.id} className="hover:bg-slate-900/50 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-emerald-400">{report.nomor_tiket}</td>
                    <td className="px-4 py-3 font-medium text-white max-w-xs truncate">{report.judul}</td>
                    <td className="px-4 py-3">{report.kategori}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-1 rounded text-[10px] font-bold ${
                        report.status === 'Selesai' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                        report.status === 'Eskalasi' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                        'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}>
                        {report.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {report.status === 'Selesai' ? (
                        <span className="text-emerald-400 font-bold text-[11px] flex items-center space-x-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Telah Diselesaikan</span>
                        </span>
                      ) : (
                        <button
                          onClick={() => setSelectedReport(report)}
                          className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs shadow-md shadow-emerald-500/20 transition-all"
                        >
                          Upload Bukti Selesai
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upload Resolution Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="glass-panel w-full max-w-lg rounded-3xl p-6 sm:p-8 border border-slate-700 shadow-2xl space-y-6 relative">
            <button
              onClick={() => setSelectedReport(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h4 className="text-lg font-bold text-white">Unggah Bukti Penyelesaian (M-002)</h4>
              <p className="text-xs text-slate-400">Tiket: <span className="font-mono text-emerald-400 font-bold">{selectedReport.nomor_tiket}</span></p>
            </div>

            {uploadSuccess ? (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-400 text-center font-bold text-sm">
                ✔ Bukti berhasil disimpan ke Public Storage (`storage/app/public/proofs`) & Notifikasi terkirim!
              </div>
            ) : (
              <form onSubmit={handleResolveSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Berkas Bukti Fisik (JPEG/PNG/PDF, Max 5MB)</label>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,application/pdf"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    required
                    className="w-full text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-emerald-500 file:text-slate-950 hover:file:bg-emerald-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Uraian Tindak Lanjut Lapangan</label>
                  <textarea
                    rows={4}
                    value={keterangan}
                    onChange={(e) => setKeterangan(e.target.value)}
                    required
                    placeholder="Jelaskan tindakan perbaikan yang telah dilakukan tim teknis instansi..."
                    className="w-full bg-slate-950 text-white rounded-xl border border-slate-700 p-3 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedReport(null)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={uploading}
                    className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-5 py-2 rounded-xl text-xs shadow-md shadow-emerald-500/20 transition-all"
                  >
                    {uploading ? 'Mengunggah...' : 'Simpan & Publikasikan'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
