import React, { useState, useEffect } from 'react';
import { FileSpreadsheet, FileCode, FileText, Database, CheckCircle2, RefreshCw } from 'lucide-react';
import type { Laporan } from '../types';
import { apiService } from '../services/api';

export const OpenDataExport: React.FC = () => {
  const [reports, setReports] = useState<Laporan[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloadingFormat, setDownloadingFormat] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await apiService.getMapReports();
      setReports(data);
    } catch (err) {
      console.error('Gagal mengambil data sampel open data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (format: string) => {
    setDownloadingFormat(format);
    const url = apiService.getExportUrl(format);

    // Trigger browser download stream
    const link = document.createElement('a');
    link.href = url;
    link.download = `LAPOR_DATA_${new Date().toISOString().slice(0, 10)}.${format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => {
      setDownloadingFormat(null);
    }, 1500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">

      {/* Header Banner */}
      <div className="glass-panel rounded-3xl p-8 border border-slate-700/80 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>

        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Database className="w-3.5 h-3.5" />
            <span>Open Data Export Engine</span>
          </div>

          <h2 className="text-3xl font-extrabold text-white tracking-tight">
            Pusat Unduhan Dataset Transparansi Publik
          </h2>

          <p className="text-sm text-slate-300 leading-relaxed">
            Mesin ekspor data terbuka (Open Data Engine) menggunakan teknologi <strong>Laravel LazyCollection Cursor Streaming</strong> untuk mendukung pengunduhan berkas skala besar secara real-time tanpa resiko <em>memory exhaustion</em> atau <em>request timeout</em>.
          </p>

          <div className="pt-2 flex flex-wrap gap-3">
            <button
              onClick={() => handleDownload('csv')}
              disabled={downloadingFormat === 'csv'}
              className="flex items-center space-x-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-5 py-2.5 rounded-xl text-sm transition-all shadow-lg shadow-emerald-500/20"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>{downloadingFormat === 'csv' ? 'Mempersiapkan CSV...' : 'Unduh Dataset CSV'}</span>
            </button>

            <button
              onClick={() => handleDownload('json')}
              disabled={downloadingFormat === 'json'}
              className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 text-teal-300 border border-slate-700 px-5 py-2.5 rounded-xl text-sm font-bold transition-all"
            >
              <FileCode className="w-4 h-4 text-teal-400" />
              <span>{downloadingFormat === 'json' ? 'Mempersiapkan JSON...' : 'Ekspor JSON API'}</span>
            </button>

            <button
              onClick={() => handleDownload('pdf')}
              disabled={downloadingFormat === 'pdf'}
              className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 text-rose-300 border border-slate-700 px-5 py-2.5 rounded-xl text-sm font-bold transition-all"
            >
              <FileText className="w-4 h-4 text-rose-400" />
              <span>{downloadingFormat === 'pdf' ? 'Mempersiapkan Rekap...' : 'Rekapitulasi PDF'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Dataset Preview Table */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-700/80 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white">Preview Dataset Terbuka</h3>
            <p className="text-xs text-slate-400">Menampilkan 100 entri sampel terbaru yang terdaftar dalam katalog Open Data nasional.</p>
          </div>

          <button
            onClick={fetchData}
            className="flex items-center space-x-1.5 text-xs text-slate-400 hover:text-emerald-400 bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-700 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Segarkan</span>
          </button>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950/60">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900 text-slate-400 uppercase tracking-wider font-bold border-b border-slate-800">
              <tr>
                <th className="px-4 py-3">Nomor Tiket</th>
                <th className="px-4 py-3">Judul Laporan</th>
                <th className="px-4 py-3">Instansi Tujuan</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Public Attachment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-500">Memuat data...</td>
                </tr>
              ) : reports.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-500">Belum ada dataset.</td>
                </tr>
              ) : (
                reports.map((report) => (
                  <tr key={report.id} className="hover:bg-slate-900/50 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-emerald-400">{report.nomor_tiket}</td>
                    <td className="px-4 py-3 font-medium text-white max-w-xs truncate">{report.judul}</td>
                    <td className="px-4 py-3 text-slate-300">{report.instansi?.nama || '-'}</td>
                    <td className="px-4 py-3">
                      <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded text-[10px] font-semibold border border-slate-700">
                        {report.kategori}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${report.status === 'Selesai' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                          report.status === 'Eskalasi' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                            'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}>
                        {report.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {report.proof_completion ? (
                        <a
                          href={report.proof_completion.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center space-x-1 text-emerald-400 hover:underline text-[11px] font-semibold"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Ada Bukti</span>
                        </a>
                      ) : (
                        <span className="text-slate-500 text-[11px]">-</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
