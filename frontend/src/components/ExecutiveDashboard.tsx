import React, { useState, useEffect } from 'react';
import { BarChart3, CheckCircle2, AlertTriangle, Star, TrendingUp, ShieldCheck, Activity, Award } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';
import type { AggregateStats } from '../types';
import { apiService } from '../services/api';

export const ExecutiveDashboard: React.FC = () => {
  const [stats, setStats] = useState<AggregateStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await apiService.getAggregateStats();
        setStats(data);
      } catch (err) {
        console.error('Gagal memuat statistik agregat:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <div className="inline-flex items-center space-x-3 px-5 py-3 rounded-2xl bg-slate-900 border border-slate-800 text-emerald-400 font-bold text-sm shadow-xl">
          <Activity className="w-5 h-5 animate-pulse" />
          <span>Memuat Metrik Agregat Transparansi Nasional...</span>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  const kategoriDist = (stats.kategori_distribution && typeof stats.kategori_distribution === 'object' && !Array.isArray(stats.kategori_distribution))
    ? stats.kategori_distribution
    : {};

  const categoryChartData = Object.entries(kategoriDist).map(([name, value]) => ({
    name,
    value,
  }));

  const topAgenciesList = Array.isArray(stats.top_agencies) ? stats.top_agencies : [];

  const BAR_COLORS = ['#10b981', '#14b8a6', '#06b6d4', '#3b82f6', '#8b5cf6', '#f59e0b'];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-950 p-6 sm:p-8 rounded-3xl border border-slate-800/80 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>

        <div className="space-y-2">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Executive Dashboard & Open Analytics (REQ-F-004)</span>
          </div>
          <h2 className="text-3xl font-black text-white tracking-tight">Ringkasan Kinerja & Transparansi Publik</h2>
          <p className="text-xs text-slate-400 max-w-2xl">
            Pemantauan agregat real-time performa penyelesaian laporan pengaduan masyarakat di seluruh kementerian & pemerintah daerah.
          </p>
        </div>

        <div className="flex items-center space-x-3 shrink-0">
          <div className="bg-slate-900/90 px-4 py-2.5 rounded-2xl border border-slate-800 flex items-center space-x-3">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <div className="text-left">
              <div className="text-[10px] text-slate-400 font-medium">Status Integrasi</div>
              <div className="text-xs font-bold text-emerald-300">SPBE Terverifikasi</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main KPI Grid - 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Total Laporan */}
        <div className="bg-slate-900/70 backdrop-blur-xl p-6 rounded-3xl border border-slate-800 hover:border-slate-700 transition-all duration-300 shadow-xl space-y-3 group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Pengaduan</span>
            <div className="p-2.5 bg-slate-800/80 rounded-2xl text-emerald-400 border border-slate-700 group-hover:scale-110 transition-transform">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="text-4xl font-black text-white font-mono tracking-tight">{stats.total_laporan}</div>
          <div className="text-xs text-slate-400 flex items-center space-x-1">
            <span className="text-emerald-400 font-bold">100%</span>
            <span>terdaftar di katalog nasional</span>
          </div>
        </div>

        {/* SLA Compliance Rate */}
        <div className="bg-slate-900/70 backdrop-blur-xl p-6 rounded-3xl border border-emerald-500/30 hover:border-emerald-500/50 transition-all duration-300 shadow-xl space-y-3 group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">Tingkat Penanganan (SLA)</span>
            <div className="p-2.5 bg-emerald-500/20 rounded-2xl text-emerald-400 border border-emerald-500/30 group-hover:scale-110 transition-transform">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="text-4xl font-black text-emerald-400 font-mono tracking-tight">{stats.sla_compliance_rate}%</div>
          <div className="text-xs text-emerald-300/80 flex items-center space-x-1">
            <span className="font-bold">{stats.selesai} laporan</span>
            <span>telah tuntas diselesaikan</span>
          </div>
        </div>

        {/* Average Rating */}
        <div className="bg-slate-900/70 backdrop-blur-xl p-6 rounded-3xl border border-amber-500/30 hover:border-amber-500/50 transition-all duration-300 shadow-xl space-y-3 group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-300">Kepuasan Publik (M-007)</span>
            <div className="p-2.5 bg-amber-500/20 rounded-2xl text-amber-400 border border-amber-500/30 group-hover:scale-110 transition-transform">
              <Star className="w-5 h-5 fill-amber-400" />
            </div>
          </div>
          <div className="text-4xl font-black text-white font-mono tracking-tight">{stats.avg_rating} <span className="text-lg text-slate-500">/ 5.0</span></div>
          <div className="text-xs text-slate-400 flex items-center space-x-1">
            <span className="text-amber-400 font-bold">Indeks Kepuasan</span>
            <span>masyarakat</span>
          </div>
        </div>

        {/* Eskalasi SLA */}
        <div className="bg-slate-900/70 backdrop-blur-xl p-6 rounded-3xl border border-rose-500/30 hover:border-rose-500/50 transition-all duration-300 shadow-xl space-y-3 group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-300">Eskalasi SLA (&gt;3 Hari)</span>
            <div className="p-2.5 bg-rose-500/20 rounded-2xl text-rose-400 border border-rose-500/30 group-hover:scale-110 transition-transform">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="text-4xl font-black text-rose-400 font-mono tracking-tight">{stats.eskalasi}</div>
          <div className="text-xs text-rose-300/80 flex items-center space-x-1">
            <span className="font-bold">Eskalasi Otomatis</span>
            <span>KemenPAN-RB</span>
          </div>
        </div>

      </div>

      {/* Status Breakdown Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-slate-900/90 p-4 rounded-2xl border border-emerald-500/30 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-300">Selesai (Solved)</span>
          <span className="font-mono font-bold text-sm text-emerald-400">{stats.selesai}</span>
        </div>
        <div className="bg-slate-900/90 p-4 rounded-2xl border border-amber-500/30 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-300">Dalam Proses</span>
          <span className="font-mono font-bold text-sm text-amber-400">{stats.proses}</span>
        </div>
        <div className="bg-slate-900/90 p-4 rounded-2xl border border-rose-500/30 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-300">Eskalasi SLA</span>
          <span className="font-mono font-bold text-sm text-rose-400">{stats.eskalasi}</span>
        </div>
        <div className="bg-slate-900/90 p-4 rounded-2xl border border-blue-500/30 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-300">Pending</span>
          <span className="font-mono font-bold text-sm text-blue-400">{stats.pending}</span>
        </div>
      </div>

      {/* Analytics Graphics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Category Distribution Chart (7 Cols) */}
        <div className="lg:col-span-7 bg-slate-900/80 backdrop-blur-xl p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-xl space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-white">Sebaran Laporan per Kategori</h3>
              <p className="text-xs text-slate-400">Komposisi pengaduan publik yang masuk ke sistem LAPOR-TODM</p>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
              {categoryChartData.length} Kategori
            </span>
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '16px',
                    color: '#fff',
                    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
                  }}
                  cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {categoryChartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={BAR_COLORS[index % BAR_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Agencies Performance Leaderboard (5 Cols) */}
        <div className="lg:col-span-5 bg-slate-900/80 backdrop-blur-xl p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center space-x-2">
              <Award className="w-5 h-5 text-emerald-400" />
              <h3 className="text-lg font-bold text-white">Leaderboard Instansi</h3>
            </div>
            <span className="text-xs text-slate-400 font-medium">Tingkat Penanganan</span>
          </div>

          <div className="space-y-5">
            {topAgenciesList.map((agency, idx) => (
              <div key={agency.id} className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-2 truncate">
                    <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-400 flex items-center justify-center font-mono text-[10px] font-bold shrink-0">
                      {idx + 1}
                    </span>
                    <span className="font-semibold text-white truncate max-w-[180px]">{agency.nama}</span>
                  </div>
                  <span className="font-mono font-bold text-emerald-400 text-xs">
                    {agency.rate}% ({agency.selesai}/{agency.total})
                  </span>
                </div>

                <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800 p-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 rounded-full transition-all duration-700"
                    style={{ width: `${Math.max(agency.rate, 8)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
