<?php

namespace Database\Seeders;

use App\Models\Instansi;
use Illuminate\Database\Seeder;

class InstansiSeeder extends Seeder
{
    public function run(): void
    {
        $data = [
            ['kode_instansi' => 'KEMENPANRB', 'nama_instansi' => 'Kementerian Pendayagunaan Aparatur Negara dan Reformasi Birokrasi', 'kategori' => 'Kementerian', 'kontak_email' => 'pengaduan@kemenpanrb.go.id'],
            ['kode_instansi' => 'KEMENPU', 'nama_instansi' => 'Kementerian Pekerjaan Umum dan Perumahan Rakyat', 'kategori' => 'Kementerian', 'kontak_email' => 'pengaduan@pu.go.id'],
            ['kode_instansi' => 'KEMENDIKBUD', 'nama_instansi' => 'Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi', 'kategori' => 'Kementerian', 'kontak_email' => 'lapor@kemdikbud.go.id'],
            ['kode_instansi' => 'KEMENKES', 'nama_instansi' => 'Kementerian Kesehatan Republik Indonesia', 'kategori' => 'Kementerian', 'kontak_email' => 'kontak@kemkes.go.id'],
            ['kode_instansi' => 'PEMPROV_DKI', 'nama_instansi' => 'Pemerintah Provinsi DKI Jakarta', 'kategori' => 'Pemerintah Daerah', 'kontak_email' => 'dki@jakarta.go.id'],
            ['kode_instansi' => 'PEMPROV_JABAR', 'nama_instansi' => 'Pemerintah Provinsi Jawa Barat', 'kategori' => 'Pemerintah Daerah', 'kontak_email' => 'diskominfo@jabarprov.go.id'],
            ['kode_instansi' => 'KEMENHUB', 'nama_instansi' => 'Kementerian Perhubungan Republik Indonesia', 'kategori' => 'Kementerian', 'kontak_email' => 'info@dephub.go.id'],
        ];

        foreach ($data as $item) {
            Instansi::updateOrCreate(['kode_instansi' => $item['kode_instansi']], $item);
        }
    }
}
