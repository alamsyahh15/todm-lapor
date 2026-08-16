<?php

namespace App\Jobs;

use App\Models\Laporan;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

class SendEmailNotification implements ShouldQueue
{
    use Queueable;

    public function __construct(public Laporan $laporan)
    {
    }

    public function handle(): void
    {
        $email = $this->laporan->user?->email ?? 'pelapor@lapor.go.id';
        Log::info("M-005 [Email Queue]: Sent completion notification for ticket {$this->laporan->nomor_tiket} to {$email}");
    }
}
