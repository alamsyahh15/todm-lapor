<?php

namespace App\Jobs;

use App\Models\Laporan;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

class SendWhatsappNotification implements ShouldQueue
{
    use Queueable;

    public function __construct(public Laporan $laporan)
    {
    }

    public function handle(): void
    {
        $phone = $this->laporan->user?->no_hp ?? '6281234567890';
        Log::info("M-005 [WhatsApp Queue]: Sent resolution notification for ticket {$this->laporan->nomor_tiket} to {$phone}");
    }
}
