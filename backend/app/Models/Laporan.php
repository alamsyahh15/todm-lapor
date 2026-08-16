<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Laporan extends Model
{
    use HasFactory;

    protected $table = 'laporan';

    protected $fillable = [
        'nomor_tiket',
        'user_id',
        'instansi_id',
        'judul',
        'deskripsi',
        'kategori',
        'latitude',
        'longitude',
        'status',
        'is_private',
    ];

    protected $casts = [
        'latitude' => 'float',
        'longitude' => 'float',
        'is_private' => 'boolean',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function instansi(): BelongsTo
    {
        return $this->belongsTo(Instansi::class, 'instansi_id');
    }

    public function proofCompletion(): HasOne
    {
        return $this->hasOne(ProofCompletion::class, 'laporan_id');
    }

    public function rating(): HasOne
    {
        return $this->hasOne(CitizenRating::class, 'laporan_id');
    }

    public function escalationLogs(): HasMany
    {
        return $this->hasMany(EscalationLog::class, 'laporan_id');
    }
}
