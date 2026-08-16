<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Laporan;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class StatisticsExportController extends Controller
{
    public function export(Request $request)
    {
        $format = strtolower($request->query('format', 'csv'));
        $validFormats = ['csv', 'xlsx', 'json', 'pdf'];

        if (!in_array($format, $validFormats)) {
            return response()->json([
                'success' => false,
                'message' => 'Format ekspor tidak valid. Pilih csv, xlsx, json, atau pdf.',
            ], 422);
        }

        $filename = "LAPOR_DATA_" . date('Ymd_His') . ".{$format}";

        if ($format === 'json') {
            return $this->exportJson($filename);
        }

        if ($format === 'pdf') {
            return $this->exportPdfSummary($filename);
        }

        // CSV and XLSX stream fallback
        return $this->exportCsv($filename);
    }

    private function exportCsv(string $filename): StreamedResponse
    {
        $headers = [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
            'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
            'Expires' => '0',
        ];

        return response()->streamDownload(function () {
            $handle = fopen('php://output', 'w');
            // BOM for Excel UTF-8 support
            fputs($handle, "\xEF\xBB\xBF");

            // CSV Header line
            fputcsv($handle, [
                'Nomor Tiket',
                'Judul Laporan',
                'Instansi Tujuan',
                'Kategori',
                'Latitude',
                'Longitude',
                'Status',
                'Status Privat',
                'Tanggal Dibuat',
                'Status Bukti Penyelesaian'
            ]);

            Laporan::with(['instansi', 'proofCompletion'])->cursor()->each(function ($lap) use ($handle) {
                fputcsv($handle, [
                    $lap->nomor_tiket,
                    $lap->judul,
                    $lap->instansi?->nama_instansi ?? '-',
                    $lap->kategori,
                    $lap->latitude,
                    $lap->longitude,
                    $lap->status,
                    $lap->is_private ? 'Privat' : 'Publik',
                    $lap->created_at?->format('Y-m-d H:i:s'),
                    $lap->proofCompletion ? 'Ada Bukti' : 'Belum Ada'
                ]);
            });

            fclose($handle);
        }, $filename, $headers);
    }

    private function exportJson(string $filename): StreamedResponse
    {
        $headers = [
            'Content-Type' => 'application/json',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ];

        return response()->streamDownload(function () {
            echo "[\n";
            $first = true;

            Laporan::with(['instansi', 'proofCompletion'])->cursor()->each(function ($lap) use (&$first) {
                if (!$first) {
                    echo ",\n";
                }
                $first = false;

                $item = [
                    'nomor_tiket' => $lap->nomor_tiket,
                    'judul' => $lap->judul,
                    'kategori' => $lap->kategori,
                    'instansi' => $lap->instansi?->nama_instansi,
                    'status' => $lap->status,
                    'latitude' => (float) $lap->latitude,
                    'longitude' => (float) $lap->longitude,
                    'created_at' => $lap->created_at?->toIso8601String(),
                    'proof_completed' => (bool) $lap->proofCompletion,
                ];

                echo json_encode($item, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
            });

            echo "\n]";
        }, $filename, $headers);
    }

    private function exportPdfSummary(string $filename): StreamedResponse
    {
        $headers = [
            'Content-Type' => 'text/html',
            'Content-Disposition' => "inline; filename=\"{$filename}.html\"",
        ];

        return response()->streamDownload(function () {
            $total = Laporan::count();
            $selesai = Laporan::where('status', 'Selesai')->count();
            $proses = Laporan::where('status', 'Proses')->count();
            $eskalasi = Laporan::where('status', 'Eskalasi')->count();

            echo "<html><head><style>
                body { font-family: Arial, sans-serif; padding: 20px; }
                h1 { color: #0f172a; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th, td { border: 1px solid #cbd5e1; padding: 8px 12px; text-align: left; }
                th { background: #1e293b; color: white; }
            </style></head><body>
                <h1>Rekapitulasi Open Data LAPOR-TODM</h1>
                <p>Diproses pada: " . date('d M Y H:i:s') . "</p>
                <ul>
                    <li>Total Laporan: {$total}</li>
                    <li>Selesai: {$selesai}</li>
                    <li>Dalam Proses: {$proses}</li>
                    <li>Eskalasi SLA: {$eskalasi}</li>
                </ul>
                <table>
                    <tr><th>Nomor Tiket</th><th>Judul</th><th>Instansi</th><th>Status</th><th>Tanggal</th></tr>";

            Laporan::with('instansi')->latest()->take(50)->cursor()->each(function ($lap) {
                echo "<tr>
                    <td>{$lap->nomor_tiket}</td>
                    <td>{$lap->judul}</td>
                    <td>{$lap->instansi?->nama_instansi}</td>
                    <td>{$lap->status}</td>
                    <td>" . $lap->created_at?->format('Y-m-d') . "</td>
                </tr>";
            });

            echo "</table></body></html>";
        }, $filename, $headers);
    }
}
