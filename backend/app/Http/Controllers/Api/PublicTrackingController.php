<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\LaporanResource;
use App\Models\Laporan;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;

class PublicTrackingController extends Controller
{
    public function show(string $ticket): JsonResponse
    {
        $cacheKey = "ticket:{$ticket}";

        $reportData = Cache::remember($cacheKey, 300, function () use ($ticket) {
            $laporan = Laporan::with([
                'instansi',
                'proofCompletion',
                'rating',
                'escalationLogs',
                'user'
            ])->where('nomor_tiket', $ticket)->first();

            if (!$laporan) {
                return null;
            }

            return (new LaporanResource($laporan))->resolve();
        });

        if (!$reportData) {
            return response()->json([
                'success' => false,
                'message' => 'Laporan tidak ditemukan. Periksa kembali nomor tiket Anda.',
                'errors' => null,
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $reportData,
            'message' => 'Detail pelacakan laporan berhasil dimuat',
        ]);
    }
}
