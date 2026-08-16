import React, { useState, useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, CircleMarker } from 'react-leaflet';
import L from 'leaflet';
import type { Laporan, ReportStatus } from '../types';
import { apiService } from '../services/api';
import { MapPin, Filter, Building2, ExternalLink, Flame, Layers, TrendingUp } from 'lucide-react';

interface InteractiveMapProps {
  onSelectTicket: (ticket: string) => void;
}

interface ProvinceGroup {
  id: string;
  name: string;
  lat: number;
  lng: number;
  total: number;
  selesai: number;
  proses: number;
  eskalasi: number;
  pending: number;
  reports: Laporan[];
}

// Master Province Centers in Indonesia
const PROVINCES_DATA = [
  { id: 'dki', name: 'DKI Jakarta', lat: -6.2088, lng: 106.8456 },
  { id: 'jabar', name: 'Jawa Barat', lat: -6.9175, lng: 107.6191 },
  { id: 'jateng', name: 'Jawa Tengah', lat: -7.0051, lng: 110.4381 },
  { id: 'jatim', name: 'Jawa Timur', lat: -7.2575, lng: 112.7521 },
  { id: 'banten', name: 'Banten', lat: -6.1200, lng: 106.1500 },
  { id: 'sumut', name: 'Sumatra Utara', lat: 3.5952, lng: 98.6722 },
  { id: 'sulsel', name: 'Sulawesi Selatan', lat: -5.1477, lng: 119.4327 },
  { id: 'kaltim', name: 'Kalimantan Timur', lat: -0.5022, lng: 117.1536 },
  { id: 'bali', name: 'Bali', lat: -8.6705, lng: 115.2126 },
  { id: 'diy', name: 'DI Yogyakarta', lat: -7.7956, lng: 110.3695 },
];

// Custom Leaflet Icons per status for Pin Mode
const createCustomIcon = (status: ReportStatus) => {
  let color = '#3b82f6'; // blue default Pending
  if (status === 'Selesai') color = '#10b981'; // emerald
  if (status === 'Proses') color = '#f59e0b'; // amber
  if (status === 'Eskalasi') color = '#f43f5e'; // rose

  const svgIcon = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}" width="32" height="32" stroke="#ffffff" stroke-width="1.5">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
    </svg>
  `;

  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: svgIcon,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
};

// Custom Leaflet Badge Icon for Heatmap Province Label
const createProvinceHeatmapIcon = (name: string, count: number, colorHex: string) => {
  return L.divIcon({
    className: 'province-heatmap-label',
    html: `
      <div style="
        background: rgba(15, 23, 42, 0.9);
        border: 2px solid ${colorHex};
        box-shadow: 0 0 15px ${colorHex}66;
        color: white;
        padding: 4px 10px;
        border-radius: 9999px;
        white-space: nowrap;
        font-family: sans-serif;
        display: flex;
        align-items: center;
        gap: 6px;
        transform: translate(-50%, -50%);
      ">
        <span style="font-weight: 800; font-size: 11px; color: ${colorHex};">${name}</span>
        <span style="background: ${colorHex}; color: #020617; font-weight: 900; font-size: 10px; padding: 1px 6px; border-radius: 9999px;">
          ${count} Laporan
        </span>
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
};

export const InteractiveMap: React.FC<InteractiveMapProps> = ({ onSelectTicket }) => {
  const [reports, setReports] = useState<Laporan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [viewMode, setViewMode] = useState<'heatmap' | 'pin'>('heatmap');

  const categories = ['Semua', 'Infrastruktur', 'Lingkungan', 'Kesehatan', 'Pendidikan', 'Transportasi'];

  useEffect(() => {
    const fetchMapData = async () => {
      try {
        const data = await apiService.getMapReports();
        setReports(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Gagal memuat peta laporan:', err);
        setReports([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMapData();
  }, []);

  const reportList = Array.isArray(reports) ? reports : [];

  const filteredReports = selectedCategory === 'Semua'
    ? reportList
    : reportList.filter((r) => r.kategori && r.kategori.toLowerCase() === selectedCategory.toLowerCase());

  // Aggregate Reports by Province for Heatmap View
  const provinceHeatmapData: ProvinceGroup[] = useMemo(() => {
    // Map each report to nearest province center
    const provMap: { [key: string]: ProvinceGroup } = {};

    PROVINCES_DATA.forEach((p) => {
      provMap[p.id] = {
        id: p.id,
        name: p.name,
        lat: p.lat,
        lng: p.lng,
        total: 0,
        selesai: 0,
        proses: 0,
        eskalasi: 0,
        pending: 0,
        reports: [],
      };
    });

    filteredReports.forEach((r) => {
      // Find closest province
      let minDistance = Infinity;
      let closestProvId = 'dki';

      PROVINCES_DATA.forEach((p) => {
        const dist = Math.hypot(r.latitude - p.lat, r.longitude - p.lng);
        if (dist < minDistance) {
          minDistance = dist;
          closestProvId = p.id;
        }
      });

      const p = provMap[closestProvId];
      if (p) {
        p.total += 1;
        if (r.status === 'Selesai') p.selesai += 1;
        if (r.status === 'Proses') p.proses += 1;
        if (r.status === 'Eskalasi') p.eskalasi += 1;
        if (r.status === 'Pending') p.pending += 1;
        p.reports.push(r);
      }
    });

    // Return provinces with at least 1 report, sorted by total descending
    return Object.values(provMap).filter((p) => p.total > 0).sort((a, b) => b.total - a.total);
  }, [filteredReports]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">

      {/* Top Map Header & Mode Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <MapPin className="w-3.5 h-3.5" />
            <span>Geo-Spatial & Heatmap Transparansi Publik</span>
          </div>
          <h2 className="text-2xl font-extrabold text-white mt-1">Peta Sebaran Laporan Publik</h2>
        </div>

        {/* View Mode Toggle Switch & Category Filter */}
        <div className="flex flex-wrap items-center gap-3">

          {/* Mode Switcher */}
          <div className="bg-slate-900/90 p-1 rounded-2xl border border-slate-800 flex items-center shadow-inner">
            <button
              onClick={() => setViewMode('heatmap')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${viewMode === 'heatmap'
                ? 'bg-gradient-to-r from-rose-500 to-amber-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
                }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Heatmap Provinsi</span>
            </button>

            <button
              onClick={() => setViewMode('pin')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${viewMode === 'pin'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
                }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Pin Individual</span>
            </button>
          </div>

          {/* Category Filter Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            <Filter className="w-4 h-4 text-slate-400 mr-1 hidden sm:inline" />
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${selectedCategory === cat
                  ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-md shadow-emerald-500/20'
                  : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:border-slate-600'
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>

        </div>
      </div>

      {/* Mode Status Legend Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/80 p-3.5 rounded-2xl border border-slate-800 text-xs font-semibold">
        <div className="flex items-center space-x-2">
          <Layers className="w-4 h-4 text-emerald-400" />
          <span className="text-slate-200">
            {viewMode === 'heatmap' ? 'Mode Tampilan: Heatmap Kepadatan Provinsi' : 'Mode Tampilan: Pin Presisi Laporan'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {viewMode === 'heatmap' ? (
            <>
              <div className="flex items-center space-x-1.5">
                <div className="w-3 h-3 rounded-full bg-rose-500 shadow-sm shadow-rose-500/50"></div>
                <span className="text-slate-300">Kepadatan Tinggi (&ge;5 Laporan)</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                <span className="text-slate-300">Kepadatan Sedang (3-4 Laporan)</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                <span className="text-slate-300">Kepadatan Rendah (1-2 Laporan)</span>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center space-x-1.5">
                <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                <span className="text-slate-300">Selesai ({reportList.filter(r => r.status === 'Selesai').length})</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                <span className="text-slate-300">Proses ({reportList.filter(r => r.status === 'Proses').length})</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                <span className="text-slate-300">Eskalasi ({reportList.filter(r => r.status === 'Eskalasi').length})</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Map Container */}
      <div className="glass-panel rounded-3xl overflow-hidden border border-slate-700/80 shadow-2xl h-[580px] relative">
        {loading ? (
          <div className="w-full h-full flex items-center justify-center bg-slate-900 text-emerald-400 font-bold text-sm">
            Memuat peta geo-spatial heatmap...
          </div>
        ) : (
          <MapContainer
            center={[-2.5489, 118.0149]} // Center of Indonesia
            zoom={5}
            scrollWheelZoom={true}
            style={{ width: '100%', height: '100%' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* Mode 1: HEATMAP PROVINSI VIEW */}
            {viewMode === 'heatmap' && (
              <>
                {provinceHeatmapData.map((prov) => {
                  let fillColor = '#10b981'; // Emerald default low density
                  let strokeColor = '#34d399';
                  if (prov.total >= 5) {
                    fillColor = '#f43f5e'; // Rose high density
                    strokeColor = '#fb7185';
                  } else if (prov.total >= 3) {
                    fillColor = '#f59e0b'; // Amber medium density
                    strokeColor = '#fbbf24';
                  }

                  const circleRadius = 25 + prov.total * 6; // Dynamic proportional radius

                  return (
                    <React.Fragment key={prov.id}>
                      {/* Proportional Heatmap Circle Blob */}
                      <CircleMarker
                        center={[prov.lat, prov.lng]}
                        radius={circleRadius}
                        pathOptions={{
                          fillColor: fillColor,
                          fillOpacity: 0.4,
                          color: strokeColor,
                          weight: 3,
                        }}
                      >
                        <Popup>
                          <div className="p-2 space-y-3 max-w-xs">
                            <div className="border-b border-slate-700 pb-2">
                              <span className="text-[10px] uppercase font-bold text-slate-400">Ringkasan Wilayah</span>
                              <h4 className="text-lg font-black text-white leading-tight">{prov.name}</h4>
                            </div>

                            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                              <div className="text-xs text-slate-400 font-bold uppercase">Total Laporan Terdaftar</div>
                              <div className="text-2xl font-black text-emerald-400 font-mono">{prov.total} Laporan</div>
                            </div>

                            {/* Status Breakdown Pills */}
                            <div className="grid grid-cols-3 gap-1.5 text-center text-[10px] font-bold">
                              <div className="bg-emerald-500/20 text-emerald-300 p-1.5 rounded-lg border border-emerald-500/30">
                                <div>{prov.selesai}</div>
                                <div className="text-[9px]">Selesai</div>
                              </div>

                              <div className="bg-amber-500/20 text-amber-300 p-1.5 rounded-lg border border-amber-500/30">
                                <div>{prov.proses}</div>
                                <div className="text-[9px]">Proses</div>
                              </div>

                              <div className="bg-rose-500/20 text-rose-300 p-1.5 rounded-lg border border-rose-500/30">
                                <div>{prov.eskalasi}</div>
                                <div className="text-[9px]">Eskalasi</div>
                              </div>
                            </div>

                            {/* Top Ticket Links */}
                            <div className="space-y-1.5 pt-1">
                              <span className="text-[10px] text-slate-400 font-bold uppercase">Daftar Tiket Terkait:</span>
                              <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                                {prov.reports.map((r) => (
                                  <button
                                    key={r.id}
                                    onClick={() => onSelectTicket(r.nomor_tiket)}
                                    className="w-full text-left bg-slate-800 hover:bg-slate-700 p-2 rounded-lg text-xs flex items-center justify-between transition-colors border border-slate-700"
                                  >
                                    <span className="font-mono font-bold text-emerald-400">{r.nomor_tiket}</span>
                                    <span className="text-[10px] text-slate-300 truncate max-w-[120px]">{r.judul}</span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        </Popup>
                      </CircleMarker>

                      {/* Floating Province Badge Marker */}
                      <Marker
                        position={[prov.lat, prov.lng]}
                        icon={createProvinceHeatmapIcon(prov.name, prov.total, fillColor)}
                      />
                    </React.Fragment>
                  );
                })}
              </>
            )}

            {/* Mode 2: INDIVIDUAL PIN VIEW */}
            {viewMode === 'pin' && (
              <>
                {filteredReports.map((report) => (
                  <Marker
                    key={report.id}
                    position={[report.latitude, report.longitude]}
                    icon={createCustomIcon(report.status)}
                  >
                    <Popup>
                      <div className="p-1 space-y-2 max-w-xs">
                        <div className="flex items-center justify-between gap-2 border-b border-slate-700 pb-1.5">
                          <span className="font-mono text-xs font-bold text-emerald-400">{report.nomor_tiket}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${report.status === 'Selesai' ? 'bg-emerald-500/20 text-emerald-300' :
                            report.status === 'Eskalasi' ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'
                            }`}>
                            {report.status}
                          </span>
                        </div>

                        <h4 className="font-bold text-sm text-white leading-tight">{report.judul}</h4>

                        <div className="text-xs text-slate-300 flex items-center space-x-1">
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                          <span className="truncate">{report.instansi?.nama || 'Instansi Terkait'}</span>
                        </div>

                        <button
                          onClick={() => onSelectTicket(report.nomor_tiket)}
                          className="w-full mt-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-1.5 px-3 rounded-lg text-xs flex items-center justify-center space-x-1 transition-all"
                        >
                          <span>Detail & Bukti</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </>
            )}

          </MapContainer>
        )}
      </div>

      {/* Provincial Summary Leaderboard Card */}
      <div className="bg-slate-900/80 p-6 rounded-3xl border border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            <h3 className="text-base font-bold text-white">Ringkasan Kepadatan Pengaduan per Provinsi</h3>
          </div>
          <span className="text-xs text-slate-400 font-semibold">{provinceHeatmapData.length} Wilayah Terdaftar</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {provinceHeatmapData.map((prov) => {
            const percentageSLA = prov.total > 0 ? Math.round((prov.selesai / prov.total) * 100) : 0;
            return (
              <div key={prov.id} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-white">{prov.name}</span>
                  <span className="font-mono font-black text-sm text-emerald-400">{prov.total} Laporan</span>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all"
                    style={{ width: `${percentageSLA}%` }}
                  ></div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>{prov.selesai} Selesai / {prov.eskalasi} Eskalasi</span>
                  <span className="text-emerald-400 font-bold">{percentageSLA}% SLA Selesai</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
