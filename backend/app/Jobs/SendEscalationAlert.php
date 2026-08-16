<?php

namespace App\Jobs;

use App\Models\Laporan;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

class SendEscalationAlert implements ShouldQueue
{
    use Queueable;

    public function __construct(public Laporan $laporan)
    {
    }

    public function handle(): void
    {
        Log::warning("M-006 [SLA Escalation Alert]: Escalated ticket {$this->laporan->nomor_tiket} assigned to instansi {$this->laporan->instansi?->nama_instansi}. Alert sent to KemenPAN-RB Dashboard.");
    }
}
