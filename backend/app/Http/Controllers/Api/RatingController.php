<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CitizenRating;
use App\Models\Laporan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class RatingController extends Controller
{
    public function store(Request $request, string $ticket): JsonResponse
    {
        $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'review' => 'nullable|string|max:1000',
        ]);

        $laporan = Laporan::where('nomor_tiket', $ticket)->firstOrFail();

        if ($laporan->status !== 'Selesai') {
            return response()->json([
                'success' => false,
                'message' => 'Rating dan ulasan hanya dapat diberikan untuk laporan dengan status Selesai.',
            ], 422);
        }

        $rating = CitizenRating::updateOrCreate(
            ['laporan_id' => $laporan->id],
            [
                'rating' => $request->input('rating'),
                'review' => $request->input('review'),
            ]
        );

        Cache::forget("ticket:{$ticket}");
        Cache::forget('national_aggregate_stats');

        return response()->json([
            'success' => true,
            'data' => $rating,
            'message' => 'Terima kasih, ulasan dan penilaian Anda berhasil disimpan.',
        ]);
    }
}
