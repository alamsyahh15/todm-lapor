<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\LaporanResource;
use App\Models\Instansi;
use App\Models\Laporan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

class ReportController extends Controller
{
    public function indexForMap(): JsonResponse
    {
        $reports = Cache::remember('reports_map_list', 120, function () {
            return Laporan::with(['instansi', 'proofCompletion'])
                ->latest()
                ->take(100)
                ->get()
                ->map(fn($lap) => (new LaporanResource($lap))->resolve())
                ->all(); // Plain array to prevent PHP class serialization issues in cache
        });

        return response()->json([
            'success' => true,
            'data' => is_array($reports) ? array_values($reports) : [],
            'message' => 'Daftar lokasi laporan berhasil dimuat.',
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'instansi_id' => 'required|exists:instansi,id',
            'judul' => 'required|string|max:200',
            'deskripsi' => 'required|string|min:20',
            'kategori' => 'required|string',
            'latitude' => 'required|numeric',
            'longitude' => 'required|numeric',
            'is_private' => 'nullable|boolean',
        ]);

        $ticket = 'TKT-' . date('Ymd') . '-' . strtoupper(Str::random(6));

        $laporan = Laporan::create([
            'nomor_tiket' => $ticket,
            'user_id' => $request->user()?->id,
            'instansi_id' => $request->instansi_id,
            'judul' => $request->judul,
            'deskripsi' => $request->deskripsi,
            'kategori' => $request->kategori,
            'latitude' => $request->latitude,
            'longitude' => $request->longitude,
            'status' => 'Pending',
            'is_private' => $request->boolean('is_private'),
        ]);

        Cache::forget('reports_map_list');
        Cache::forget('national_aggregate_stats');

        $laporan->load(['instansi', 'user']);

        return response()->json([
            'success' => true,
            'data' => (new LaporanResource($laporan))->resolve(),
            'message' => "Laporan berhasil dibuat dengan nomor tiket: {$ticket}",
        ], 201);
    }

    public function listAgencyReports(Request $request): JsonResponse
    {
        $user = $request->user();

        $query = Laporan::with(['instansi', 'proofCompletion', 'rating', 'escalationLogs', 'user']);

        if ($user->role === 'admin_instansi' && $user->instansi_id) {
            $query->where('instansi_id', $user->instansi_id);
        }

        $paginated = $query->latest()->paginate(15);
        $paginated->getCollection()->transform(function ($lap) {
            return (new LaporanResource($lap))->resolve();
        });

        return response()->json([
            'success' => true,
            'data' => $paginated->items(),
            'message' => 'Daftar laporan instansi berhasil dimuat.',
        ]);
    }

    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'status' => 'required|in:Pending,Proses,Selesai,Eskalasi',
        ]);

        $laporan = Laporan::findOrFail($id);
        $laporan->update(['status' => $request->status]);

        Cache::forget("ticket:{$laporan->nomor_tiket}");
        Cache::forget('reports_map_list');
        Cache::forget('national_aggregate_stats');

        return response()->json([
            'success' => true,
            'data' => (new LaporanResource($laporan->fresh(['instansi', 'proofCompletion', 'user'])))->resolve(),
            'message' => 'Status laporan berhasil diperbarui.',
        ]);
    }

    public function listInstansi(): JsonResponse
    {
        $instansi = Cache::remember('instansi_list', 3600, function () {
            return Instansi::all()->toArray();
        });

        return response()->json([
            'success' => true,
            'data' => $instansi,
            'message' => 'Daftar instansi berhasil dimuat.',
        ]);
    }
}
