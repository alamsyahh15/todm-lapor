<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Instansi extends Model
{
    use HasFactory;

    protected $table = 'instansi';

    protected $fillable = [
        'kode_instansi',
        'nama_instansi',
        'kategori',
        'kontak_email',
    ];

    public function laporans(): HasMany
    {
        return $this->hasMany(Laporan::class, 'instansi_id');
    }

    public function users(): HasMany
    {
        return $this->hasMany(User::class, 'instansi_id');
    }
}
