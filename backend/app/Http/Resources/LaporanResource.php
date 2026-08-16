<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class LaporanResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $isPrivate = (bool) $this->is_private;

        return [
            'id' => $this->id,
            'nomor_tiket' => $this->nomor_tiket,
            'judul' => $this->judul,
            'deskripsi' => $this->deskripsi,
            'kategori' => $this->kategori,
            'latitude' => $this->latitude,
            'longitude' => $this->longitude,
            'status' => $this->status,
            'is_private' => $isPrivate,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
            'pelapor' => [
                'nama' => $isPrivate ? 'Masyarakat (Identitas Dirahasiakan)' : ($this->user ? $this->user->name : 'Pelapor Anonim'),
                'email' => $isPrivate ? null : $this->user?->email,
            ],
            'instansi' => $this->instansi ? [
                'id' => $this->instansi->id,
                'kode' => $this->instansi->kode_instansi,
                'nama' => $this->instansi->nama_instansi,
                'kategori' => $this->instansi->kategori,
            ] : null,
            'proof_completion' => $this->proofCompletion ? [
                'id' => $this->proofCompletion->id,
                'file_url' => $this->proofCompletion->file_url,
                'file_type' => $this->proofCompletion->file_type,
                'keterangan' => $this->proofCompletion->keterangan_tindak_lanjut,
                'uploaded_at' => $this->proofCompletion->uploaded_at?->toIso8601String(),
            ] : null,
            'rating' => $this->rating ? [
                'id' => $this->rating->id,
                'rating' => $this->rating->rating,
                'review' => $this->rating->review,
                'created_at' => $this->rating->created_at?->toIso8601String(),
            ] : null,
            'escalation_logs' => $this->escalationLogs->map(fn($log) => [
                'id' => $log->id,
                'status_awal' => $log->status_awal,
                'status_baru' => $log->status_baru,
                'alasan' => $log->alasan,
                'escalated_at' => $log->escalated_at?->toIso8601String(),
            ]),
        ];
    }
}
