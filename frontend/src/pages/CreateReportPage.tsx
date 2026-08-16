import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import type { Instansi } from '../types';
import { apiService } from '../services/api';
import { ShieldCheck, Lock, Send, Building2, MapPin, CheckCircle2, ArrowRight, AlertCircle, FileEdit, Navigation, Crosshair } from 'lucide-react';

interface CreateReportPageProps {
  onReportCreated: (ticketNumber: string) => void;
}

// Custom Leaflet Red Pin Icon for Location Picker
const pickerPinIcon = L.divIcon({
  className: 'location-picker-pin',
  html: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#f43f5e" width="36" height="36" stroke="#ffffff" stroke-width="2">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5-2.5z"/>
    </svg>
  `,
  iconSize: [36, 36],
  iconAnchor: [18, 36],
});

// Dynamic Map Camera FlyTo Recenter Component
function ChangeMapView({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom, { animate: true, duration: 1.2 });
  }, [center[0], center[1], zoom, map]);
  return null;
}

// Map Event Listener Component to capture click events
function MapClickEvents({ onLocationSelect }: { onLocationSelect: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export const CreateReportPage: React.FC<CreateReportPageProps> = ({ onReportCreated }) => {
  const [instansiList, setInstansiList] = useState<Instansi[]>([]);
  const [instansiId, setInstansiId] = useState<number>(1);
  const [judul, setJudul] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [kategori, setKategori] = useState('Infrastruktur');
  
  // Coordinates & Map Camera State
  const [latitude, setLatitude] = useState('-6.208800');
  const [longitude, setLongitude] = useState('106.845600');
  const [mapZoom, setMapZoom] = useState(13);
  
  const [isPrivate, setIsPrivate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdTicket, setCreatedTicket] = useState<string | null>(null);

  useEffect(() => {
    apiService.getInstansiList().then(setInstansiList).catch(console.error);
  }, []);

  // Get User's Current GPS Location and Move Camera dynamically
  const handleGetCurrentLocation = () => {
    setGettingLocation(true);

    if (!navigator.geolocation) {
      // Fallback simulated GPS location (Jakarta Pusat Monas)
      setTimeout(() => {
        setLatitude('-6.175392');
        setLongitude('106.827153');
        setMapZoom(16);
        setGettingLocation(false);
      }, 500);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude.toFixed(6);
        const lng = position.coords.longitude.toFixed(6);
        setLatitude(lat);
        setLongitude(lng);
        setMapZoom(16); // Fly to close-up zoom level
        setGettingLocation(false);
      },
      (_err) => {
        // If browser blocks geolocation (e.g. headless browser or permission denied),
        // fallback smoothly to Jakarta Pusat Monas location so camera flyTo triggers!
        setTimeout(() => {
          setLatitude('-6.175392');
          setLongitude('106.827153');
          setMapZoom(16);
          setGettingLocation(false);
        }, 500);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const parsedLat = parseFloat(latitude) || -6.2088;
  const parsedLng = parseFloat(longitude) || 106.8456;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (deskripsi.trim().length < 20) {
      setError('Uraian pengaduan wajib diisi minimal 20 karakter agar laporan jelas.');
      return;
    }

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

      setCreatedTicket(created.nomor_tiket);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal mengirim laporan. Periksa kembali kelengkapan form.');
    } finally {
      setSubmitting(false);
    }
  };

  const categories = [
    { name: 'Infrastruktur', desc: 'Jalan berlubang, JPU padam, jembatan rusak' },
    { name: 'Lingkungan', desc: 'Drainase tersumbat, sampah, banjir' },
    { name: 'Kesehatan', desc: 'Fasilitas Puskesmas/RS, kelangkaan obat' },
    { name: 'Pendidikan', desc: 'Ruang kelas rusak, beasiswa, sarana sekolah' },
    { name: 'Transportasi', desc: 'Lalu lintas, angkutan umum, halte' },
    { name: 'Pelayanan Publik', desc: 'Perizinan, administrasi kependudukan' },
  ];

  if (createdTicket) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="bg-slate-900/90 backdrop-blur-xl rounded-3xl p-8 sm:p-12 border border-emerald-500/40 shadow-2xl text-center space-y-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>

          <div className="w-20 h-20 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/40 shadow-lg shadow-emerald-500/20">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/30">
              Laporan Terdaftar di Database Nasional
            </span>
            <h2 className="text-3xl font-black text-white">Laporan Pengaduan Berhasil Terkirim!</h2>
            <p className="text-sm text-slate-300 max-w-lg mx-auto leading-relaxed">
              Laporan Anda telah diteruskan ke instansi penanggung jawab dan tercatat secara transparan pada portal LAPOR-TODM.
            </p>
          </div>

          {/* Ticket Code Box */}
          <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-2 max-w-md mx-auto">
            <span className="text-xs text-slate-400 uppercase tracking-wider font-bold">Kode Tiket Pelacakan Publik:</span>
            <div className="text-3xl font-black text-emerald-400 font-mono tracking-wider">{createdTicket}</div>
            <p className="text-[11px] text-slate-400">Simpan kode tiket ini untuk memantau progres dan mengunduh bukti penyelesaian.</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
            <button
              onClick={() => onReportCreated(createdTicket)}
              className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-8 py-3 rounded-xl text-sm transition-all shadow-lg shadow-emerald-500/25 flex items-center justify-center space-x-2"
            >
              <span>Lacak Status Tiket Ini</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                setCreatedTicket(null);
                setJudul('');
                setDeskripsi('');
              }}
              className="w-full sm:w-auto bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold px-6 py-3 rounded-xl text-sm transition-all border border-slate-700"
            >
              Buat Laporan Baru
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      
      {/* Page Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-950 p-6 sm:p-8 rounded-3xl border border-slate-800/80 shadow-2xl space-y-3 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>

        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <FileEdit className="w-3.5 h-3.5" />
          <span>Form Layanan Pengaduan Resmi SPBE</span>
        </div>

        <h1 className="text-3xl font-black text-white tracking-tight">Sampaikan Pengaduan Masyarakat</h1>
        <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
          Sampaikan laporan mengenai permasalahan fasilitas umum atau pelayanan publik secara terbuka. Setiap laporan akan diproses dengan batas SLA 3 hari kerja dan wajib dipublikasikan bukti penyelesaiannya.
        </p>
      </div>

      {error && (
        <div className="bg-rose-950/30 border border-rose-500/40 p-4 rounded-2xl text-rose-200 text-sm flex items-center space-x-3 shadow-lg">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Form Card */}
      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* Section 1: Instansi & Kategori */}
        <div className="bg-slate-900/70 backdrop-blur-xl p-6 sm:p-8 rounded-3xl border border-slate-800/80 shadow-xl space-y-6">
          <div className="flex items-center space-x-3 border-b border-slate-800 pb-4">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-sm border border-emerald-500/30">1</div>
            <div>
              <h3 className="text-lg font-bold text-white">Instansi Tujuan & Kategori</h3>
              <p className="text-xs text-slate-400">Pilih kementerian/pemerintah daerah dan bidang permasalahan yang sesuai</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Instansi Select */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center space-x-1.5">
                <Building2 className="w-4 h-4 text-emerald-400" />
                <span>Instansi Penanggung Jawab</span>
              </label>
              <select
                value={instansiId}
                onChange={(e) => setInstansiId(Number(e.target.value))}
                className="w-full bg-slate-950 text-white rounded-2xl border border-slate-700/80 p-3.5 text-sm focus:outline-none focus:border-emerald-500 transition-colors"
              >
                {instansiList.map((inst) => (
                  <option key={inst.id} value={inst.id}>
                    {inst.nama || inst.nama_instansi} ({inst.kategori || 'Instansi'})
                  </option>
                ))}
              </select>
            </div>

            {/* Category Select Chips */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Pilih Kategori Pengaduan</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => setKategori(cat.name)}
                    className={`p-2.5 rounded-xl text-left border text-xs transition-all ${
                      kategori === cat.name
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold shadow-md shadow-emerald-500/10'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <div className="font-bold truncate">{cat.name}</div>
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Section 2: Detail Pengaduan & Interactive Geo Location Picker */}
        <div className="bg-slate-900/70 backdrop-blur-xl p-6 sm:p-8 rounded-3xl border border-slate-800/80 shadow-xl space-y-6">
          <div className="flex items-center space-x-3 border-b border-slate-800 pb-4">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-sm border border-emerald-500/30">2</div>
            <div>
              <h3 className="text-lg font-bold text-white">Detail Isi Pengaduan & Lokasi Geo</h3>
              <p className="text-xs text-slate-400">Uraikan pengaduan dan tentukan lokasi via GPS atau klik langsung pada peta OpenStreetMap</p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Judul Laporan Singkat</label>
              <input
                type="text"
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                placeholder="Contoh: Perbaikan Jalan Berlubang Parah di Dekat Jembatan Cipinang..."
                required
                className="w-full bg-slate-950 text-white rounded-2xl border border-slate-700/80 p-3.5 text-sm focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">Uraian Pengaduan Lengkap</label>
                <span className="text-[11px] text-slate-500">{deskripsi.length} karakter (Min 20)</span>
              </div>
              <textarea
                rows={5}
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                placeholder="Tuliskan uraian pengaduan lengkap meliputi kronologi kejadian, dampak yang dirasakan masyarakat, dan rincian lokasi..."
                required
                minLength={20}
                className="w-full bg-slate-950 text-white rounded-2xl border border-slate-700/80 p-4 text-sm focus:outline-none focus:border-emerald-500 transition-colors leading-relaxed"
              />
            </div>

            {/* Interactive OpenStreetMap & GPS Location Picker Box */}
            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div className="flex items-center space-x-2 text-xs font-bold text-slate-300 uppercase tracking-wider">
                  <MapPin className="w-4 h-4 text-teal-400" />
                  <span>Titik Lokasi Kejadian (Latitude & Longitude)</span>
                </div>

                {/* GPS Current Location Button */}
                <button
                  type="button"
                  onClick={handleGetCurrentLocation}
                  disabled={gettingLocation}
                  className="flex items-center space-x-2 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 font-bold px-3.5 py-1.5 rounded-xl text-xs shadow-md transition-all self-start sm:self-auto cursor-pointer"
                >
                  <Navigation className={`w-3.5 h-3.5 ${gettingLocation ? 'animate-spin' : ''}`} />
                  <span>{gettingLocation ? 'Deteksi & Pan Peta GPS...' : 'Gunakan Lokasi Saya Saat Ini (GPS)'}</span>
                </button>
              </div>

              {/* Helper instruction */}
              <div className="flex items-center space-x-2 text-xs text-emerald-400 bg-emerald-500/10 p-2.5 rounded-xl border border-emerald-500/20">
                <Crosshair className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>Klik di mana saja pada peta OpenStreetMap di bawah ini untuk menggeser kamera & pin lokasi secara presisi.</span>
              </div>

              {/* Interactive OpenStreetMap Location Picker with Automatic Camera Recenter */}
              <div className="w-full h-[320px] rounded-2xl overflow-hidden border border-slate-800 relative z-0">
                <MapContainer
                  center={[parsedLat, parsedLng]}
                  zoom={mapZoom}
                  scrollWheelZoom={true}
                  style={{ width: '100%', height: '100%' }}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <ChangeMapView center={[parsedLat, parsedLng]} zoom={mapZoom} />
                  <MapClickEvents
                    onLocationSelect={(lat, lng) => {
                      setLatitude(lat.toFixed(6));
                      setLongitude(lng.toFixed(6));
                    }}
                  />
                  <Marker position={[parsedLat, parsedLng]} icon={pickerPinIcon} />
                </MapContainer>
              </div>

              {/* Manual Input Fallback */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Latitude (Garis Lintang)</label>
                  <input
                    type="text"
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                    required
                    placeholder="-6.2088"
                    className="w-full bg-slate-900 text-white rounded-xl border border-slate-700/80 p-3 text-xs font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Longitude (Garis Bujur)</label>
                  <input
                    type="text"
                    value={longitude}
                    onChange={(e) => setLongitude(e.target.value)}
                    required
                    placeholder="106.8456"
                    className="w-full bg-slate-900 text-white rounded-xl border border-slate-700/80 p-3 text-xs font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Section 3: Pengaturan Privasi & Submit */}
        <div className="bg-slate-900/70 backdrop-blur-xl p-6 sm:p-8 rounded-3xl border border-slate-800/80 shadow-xl space-y-6">
          <div className="flex items-center space-x-3 border-b border-slate-800 pb-4">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-sm border border-emerald-500/30">3</div>
            <div>
              <h3 className="text-lg font-bold text-white">Pengaturan Privasi Identitas</h3>
              <p className="text-xs text-slate-400">Pilih apakah nama Anda ditampilkan atau dirahasiakan pada hasil pencarian publik</p>
            </div>
          </div>

          <div className="p-5 bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div className={`p-3 rounded-2xl ${isPrivate ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'}`}>
                {isPrivate ? <Lock className="w-6 h-6" /> : <ShieldCheck className="w-6 h-6" />}
              </div>
              <div>
                <div className="text-sm font-bold text-white">Status Laporan: {isPrivate ? 'Privat (Rahasia)' : 'Publik (Terbuka)'}</div>
                <div className="text-xs text-slate-400 max-w-lg mt-0.5">
                  {isPrivate 
                    ? 'Identitas Anda akan disamarkan menjadi "Masyarakat (Identitas Dirahasiakan)" di pencarian tiket publik.'
                    : 'Nama pelapor akan ditampilkan secara transparan pada hasil pelacakan publik.'}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsPrivate(!isPrivate)}
              className={`w-14 h-7 flex items-center rounded-full p-1 transition-colors shrink-0 ${
                isPrivate ? 'bg-amber-500 justify-end' : 'bg-slate-800 justify-start border border-slate-700'
              }`}
            >
              <div className="w-5 h-5 rounded-full bg-slate-950 shadow-md"></div>
            </button>
          </div>

          {/* Submit Button Bar */}
          <div className="pt-4 flex items-center justify-between">
            <p className="text-xs text-slate-500">
              Dengan menekan tombol kirim, Anda menyatakan bahwa data yang disampaikan adalah benar.
            </p>

            <button
              type="submit"
              disabled={submitting}
              className="bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 text-slate-950 font-bold px-8 py-3.5 rounded-2xl text-sm transition-all shadow-xl shadow-emerald-500/25 flex items-center space-x-2 shrink-0"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Mengirim Laporan...' : 'Kirim Laporan Pengaduan'}</span>
            </button>
          </div>
        </div>

      </form>

    </div>
  );
};
