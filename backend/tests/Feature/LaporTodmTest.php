<?php

namespace Tests\Feature;

use App\Models\Instansi;
use App\Models\Laporan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class LaporTodmTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Seed basic instansi
        $this->instansi = Instansi::create([
            'kode_instansi' => 'KEMENPU',
            'nama_instansi' => 'Kementerian Pekerjaan Umum',
            'kategori' => 'Kementerian',
            'kontak_email' => 'pengaduan@pu.go.id',
        ]);

        $this->admin = User::create([
            'name' => 'Admin PUPR',
            'email' => 'admin.pu@pu.go.id',
            'password' => bcrypt('password123'),
            'role' => 'admin_instansi',
            'instansi_id' => $this->instansi->id,
        ]);
    }

    public function test_public_can_create_report(): void
    {
        $response = $this->postJson('/api/v1/public/reports', [
            'instansi_id' => $this->instansi->id,
            'judul' => 'Jalan Berlubang Parah',
            'deskripsi' => 'Pengaduan jalan berlubang di daerah Kalimalang Cipinang',
            'kategori' => 'Infrastruktur',
            'latitude' => -6.2415,
            'longitude' => 106.8920,
            'is_private' => false,
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('success', true);

        $this->assertDatabaseHas('laporan', [
            'judul' => 'Jalan Berlubang Parah',
            'status' => 'Pending',
        ]);
    }

    public function test_public_tracking_masks_private_identity(): void
    {
        $report = Laporan::create([
            'nomor_tiket' => 'TKT-20260812-PRIVAT',
            'instansi_id' => $this->instansi->id,
            'judul' => 'Laporan Privat Demo',
            'deskripsi' => 'Deskripsi laporan privat demo',
            'kategori' => 'Lingkungan',
            'latitude' => -6.2,
            'longitude' => 106.8,
            'status' => 'Pending',
            'is_private' => true,
        ]);

        $response = $this->getJson("/api/v1/public/reports/track/{$report->nomor_tiket}");

        $response->assertStatus(200)
            ->assertJsonPath('data.pelapor.nama', 'Masyarakat (Identitas Dirahasiakan)')
            ->assertJsonPath('data.pelapor.email', null);
    }

    public function test_agency_can_upload_proof_of_completion(): void
    {
        Storage::fake('public');

        $report = Laporan::create([
            'nomor_tiket' => 'TKT-20260810-TEST01',
            'instansi_id' => $this->instansi->id,
            'judul' => 'Jalan Rusak Dibelakang Kantor',
            'deskripsi' => 'Kerusakan jalan perlu segera ditindaklanjuti',
            'kategori' => 'Infrastruktur',
            'latitude' => -6.2,
            'longitude' => 106.8,
            'status' => 'Pending',
            'is_private' => false,
        ]);

        $file = UploadedFile::fake()->image('bukti_selesai.jpg');

        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson("/api/v1/agency/reports/{$report->id}/resolve", [
                'file' => $file,
                'keterangan_tindak_lanjut' => 'Penambalan aspal telah diselesaikan oleh tim teknis.',
            ]);

        $response->assertStatus(200)
            ->assertJsonPath('data.status', 'Selesai');

        $this->assertDatabaseHas('laporan', [
            'id' => $report->id,
            'status' => 'Selesai',
        ]);

        $this->assertDatabaseHas('proof_completion', [
            'laporan_id' => $report->id,
        ]);
    }

    public function test_open_data_export_csv_streaming(): void
    {
        Laporan::create([
            'nomor_tiket' => 'TKT-20260810-CSV',
            'instansi_id' => $this->instansi->id,
            'judul' => 'Laporan Uji CSV',
            'deskripsi' => 'Pengaduan fasilitas publik',
            'kategori' => 'Pendidikan',
            'latitude' => -6.2,
            'longitude' => 106.8,
            'status' => 'Pending',
            'is_private' => false,
        ]);

        $response = $this->get('/api/v1/public/statistics/export?format=csv');

        $response->assertStatus(200);
        $response->assertHeader('Content-Type', 'text/csv; charset=UTF-8');
        $this->assertStringContainsString('Nomor Tiket', $response->streamedContent());
        $this->assertStringContainsString('TKT-20260810-CSV', $response->streamedContent());
    }
}
