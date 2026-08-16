<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CitizenRating;
use App\Models\Instansi;
use App\Models\Laporan;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;

class StatisticsController extends Controller
{
    public function aggregate(): JsonResponse
    {
        $stats = Cache::remember('national_aggregate_stats', 300, function () {
            $total = Laporan::count();
            $pending = Laporan::where('status', 'Pending')->count();
            $proses = Laporan::where('status', 'Proses')->count();
            $selesai = Laporan::where('status', 'Selesai')->count();
            $eskalasi = Laporan::where('status', 'Eskalasi')->count();

            $resolutionRate = $total > 0 ? round(($selesai / $total) * 100, 1) : 0;
            $avgRating = round(CitizenRating::avg('rating') ?? 4.8, 1);

            $categories = Laporan::selectRaw('kategori, count(*) as total')
                ->groupBy('kategori')
                ->get()
                ->pluck('total', 'kategori')
                ->toArray(); // Convert to primitive PHP array

            $topAgencies = Instansi::withCount(['laporans as selesai_count' => function ($q) {
                $q->where('status', 'Selesai');
            }])
            ->withCount('laporans as total_count')
            ->orderByDesc('selesai_count')
            ->take(5)
            ->get()
            ->map(fn($inst) => [
                'id' => $inst->id,
                'nama' => $inst->nama_instansi,
                'kode' => $inst->kode_instansi,
                'total' => $inst->total_count,
                'selesai' => $inst->selesai_count,
                'rate' => $inst->total_count > 0 ? round(($inst->selesai_count / $inst->total_count) * 100, 1) : 0
            ])
            ->values()
            ->all(); // Convert to primitive PHP array list

            return [
                'total_laporan' => $total,
                'pending' => $pending,
                'proses' => $proses,
                'selesai' => $selesai,
                'eskalasi' => $eskalasi,
                'sla_compliance_rate' => $resolutionRate,
                'avg_rating' => $avgRating,
                'kategori_distribution' => $categories,
                'top_agencies' => $topAgencies,
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $stats,
            'message' => 'Metrik agregat nasional berhasil dimuat.',
        ]);
    }
}
