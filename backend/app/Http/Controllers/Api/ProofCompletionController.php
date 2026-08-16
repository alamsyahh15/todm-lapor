<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\LaporanResource;
use App\Jobs\SendEmailNotification;
use App\Jobs\SendWhatsappNotification;
use App\Models\Laporan;
use App\Models\ProofCompletion;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ProofCompletionController extends Controller
{
    public function store(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'file' => 'required|file|mimes:jpeg,png,jpg,pdf|max:5120',
            'keterangan_tindak_lanjut' => 'required|string|min:10',
        ]);

        $laporan = Laporan::findOrFail($id);

        $file = $request->file('file');
        $extension = $file->getClientOriginalExtension();
        $filename = 'bukti_' . $laporan->nomor_tiket . '_' . Str::random(8) . '.' . $extension;
        $subFolder = 'proofs/' . date('Y/m');

        $path = $file->storeAs($subFolder, $filename, 'public');

        $proof = ProofCompletion::updateOrCreate(
            ['laporan_id' => $laporan->id],
            [
                'file_path' => $path,
                'file_type' => $file->getClientMimeType(),
                'keterangan_tindak_lanjut' => $request->input('keterangan_tindak_lanjut'),
                'uploaded_at' => now(),
            ]
        );

        $laporan->update([
            'status' => 'Selesai',
        ]);

        // Clear tracking cache
        Cache::forget("ticket:{$laporan->nomor_tiket}");

        // Dispatch queued notifications
        SendWhatsappNotification::dispatch($laporan);
        SendEmailNotification::dispatch($laporan);

        $laporan->load(['instansi', 'proofCompletion', 'rating', 'escalationLogs', 'user']);

        return response()->json([
            'success' => true,
            'data' => new LaporanResource($laporan),
            'message' => 'Bukti penyelesaian laporan berhasil diunggah & status diperbarui menjadi Selesai.',
        ]);
    }
}
