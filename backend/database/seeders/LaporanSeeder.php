<?php

namespace Database\Seeders;

use App\Models\CitizenRating;
use App\Models\EscalationLog;
use App\Models\Instansi;
use App\Models\Laporan;
use App\Models\ProofCompletion;
use App\Models\User;
use Illuminate\Database\Seeder;

class LaporanSeeder extends Seeder
{
    public function run(): void
    {
        $pu = Instansi::where('kode_instansi', 'KEMENPU')->first();
        $dki = Instansi::where('kode_instansi', 'PEMPROV_DKI')->first();
        $jabar = Instansi::where('kode_instansi', 'PEMPROV_JABAR')->first();
        $kemenkes = Instansi::where('kode_instansi', 'KEMENKES')->first();
        $kemendikbud = Instansi::where('kode_instansi', 'KEMENDIKBUD')->first();
        $user = User::where('role', 'pelapor')->first();

        // 1. Selesai (Completed with proof & rating)
        $lap1 = Laporan::create([
            'nomor_tiket' => 'TKT-20260810-PU001',
            'user_id' => $user?->id,
            'instansi_id' => $pu->id,
            'judul' => 'Perbaikan Jalan Berlubang di Jalan Raya Kalimalang',
            'deskripsi' => 'Terdapat lubang berdiameter 1 meter yang membahayakan pengendara sepeda motor di dekat Jembatan Cipinang.',
            'kategori' => 'Infrastruktur',
            'latitude' => -6.2415,
            'longitude' => 106.8920,
            'status' => 'Selesai',
            'is_private' => false,
            'created_at' => now()->subDays(5),
        ]);

        ProofCompletion::create([
            'laporan_id' => $lap1->id,
            'file_path' => 'proofs/2026/08/bukti_kalimalang_selesai.jpg',
            'file_type' => 'image/jpeg',
            'keterangan_tindak_lanjut' => 'Tim Dinas PUPR telah melakukan penambalan aspal hotmix setebal 10cm dan pengerasan ulang pada tanggal 12 Agustus 2026.',
            'uploaded_at' => now()->subDays(3),
        ]);

        CitizenRating::create([
            'laporan_id' => $lap1->id,
            'rating' => 5,
            'review' => 'Respon sangat cepat! Jalanan sudah mulus kembali dan aman dilewati malam hari.',
        ]);

        // 2. Selesai (Private report)
        $lap2 = Laporan::create([
            'nomor_tiket' => 'TKT-20260812-DKI002',
            'user_id' => $user?->id,
            'instansi_id' => $dki->id,
            'judul' => 'Pengurasan Saluran Air Pencegahan Genangan Sudirman',
            'deskripsi' => 'Drainase tersumbat sampah plastik di area sekitar FX Sudirman menyebabkan genangan air saat hujan deras.',
            'kategori' => 'Lingkungan',
            'latitude' => -6.2255,
            'longitude' => 106.8028,
            'status' => 'Selesai',
            'is_private' => true,
            'created_at' => now()->subDays(3),
        ]);

        ProofCompletion::create([
            'laporan_id' => $lap2->id,
            'file_path' => 'proofs/2026/08/bukti_drainase_sudirman.jpg',
            'file_type' => 'image/jpeg',
            'keterangan_tindak_lanjut' => 'Petukan Pasukan Biru Dinas SDA telah menguras limbah lumpur dan sampah plastik sepanjang 150m.',
            'uploaded_at' => now()->subDays(1),
        ]);

        CitizenRating::create([
            'laporan_id' => $lap2->id,
            'rating' => 5,
            'review' => 'Privasi terjaga dengan baik dan masalah genangan langsung teratasi.',
        ]);

        // 3. Dalam Proses
        Laporan::create([
            'nomor_tiket' => 'TKT-20260814-JABAR03',
            'user_id' => $user?->id,
            'instansi_id' => $jabar->id,
            'judul' => 'Penerangan Jalan Umum Padam di Jalur Dago Bandung',
            'deskripsi' => 'Lampu PJU sepanjang Jalan Ir H Djuanda No 120-150 mati total sejak 2 hari yang lalu.',
            'kategori' => 'Infrastruktur',
            'latitude' => -6.8870,
            'longitude' => 107.6150,
            'status' => 'Proses',
            'is_private' => false,
            'created_at' => now()->subDays(2),
        ]);

        // 4. Eskalasi (Overdue > 3 days)
        $lap4 = Laporan::create([
            'nomor_tiket' => 'TKT-20260805-KES004',
            'user_id' => $user?->id,
            'instansi_id' => $kemenkes->id,
            'judul' => 'Kelangkaan Obat Antivirus di Puskesmas Wilayah Pesisir',
            'deskripsi' => 'Stok obat-obatan dasar dan ketersediaan alkes di Puskesmas Sambagatel tidak mencukupi sejak awal bulan.',
            'kategori' => 'Kesehatan',
            'latitude' => -7.2504,
            'longitude' => 112.7688,
            'status' => 'Eskalasi',
            'is_private' => false,
            'created_at' => now()->subDays(7),
        ]);

        EscalationLog::create([
            'laporan_id' => $lap4->id,
            'status_awal' => 'Pending',
            'status_baru' => 'Eskalasi',
            'alasan' => 'Tidak ada respon pertama dari instansi terkait setelah 3 hari kerja.',
            'escalated_at' => now()->subDays(4),
        ]);

        // 5. Pending (Baru masuk)
        Laporan::create([
            'nomor_tiket' => 'TKT-20260815-EDU005',
            'user_id' => $user?->id,
            'instansi_id' => $kemendikbud->id,
            'judul' => 'Fasilitas Atap Ruang Kelas Rusak Parah di SDN 01 Kebayoran',
            'deskripsi' => 'Atap plafon kelas 4 bocor dan rawan roboh saat kegiatan belajar mengajar berlangsung.',
            'kategori' => 'Pendidikan',
            'latitude' => -6.2440,
            'longitude' => 106.7830,
            'status' => 'Pending',
            'is_private' => false,
            'created_at' => now()->subHours(4),
        ]);
    }
}
