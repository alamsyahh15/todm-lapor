<?php

namespace App\Console\Commands;

use App\Jobs\SendEscalationAlert;
use App\Models\EscalationLog;
use App\Models\Laporan;
use Carbon\Carbon;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Cache;

class SlaEscalationCommand extends Command
{
    protected $signature = 'sla:check-escalation {--days=3 : Minimum business days threshold}';
    protected $description = 'Periksa laporan yang melebihi SLA 3 hari kerja tanpa penanganan dan tingkatkan status menjadi Eskalasi (M-006)';

    public function handle(): int
    {
        $thresholdDays = (int) $this->option('days');
        $this->info("Memeriksa laporan dengan penanganan > {$thresholdDays} hari kerja...");

        // Fetch reports in Pending or Proses status
        $overdueReports = Laporan::with('instansi')
            ->whereIn('status', ['Pending', 'Proses'])
            ->get()
            ->filter(function ($laporan) use ($thresholdDays) {
                return $this->calculateWorkingDays($laporan->created_at, now()) >= $thresholdDays;
            });

        $count = 0;
        foreach ($overdueReports as $laporan) {
            $oldStatus = $laporan->status;
            $laporan->update(['status' => 'Eskalasi']);

            EscalationLog::create([
                'laporan_id' => $laporan->id,
                'status_awal' => $oldStatus,
                'status_baru' => 'Eskalasi',
                'alasan' => "Tidak ada tindakan pertama melebihi batas SLA {$thresholdDays} hari kerja.",
                'escalated_at' => now(),
            ]);

            Cache::forget("ticket:{$laporan->nomor_tiket}");

            SendEscalationAlert::dispatch($laporan);
            $this->line(" - Laporan [{$laporan->nomor_tiket}] di-eskalasi dari status {$oldStatus}.");
            $count++;
        }

        Cache::forget('reports_map_list');
        Cache::forget('national_aggregate_stats');

        $this->info("Proses selesai. Total {$count} laporan di-eskalasi.");
        return Command::SUCCESS;
    }

    private function calculateWorkingDays(Carbon $startDate, Carbon $endDate): int
    {
        $days = 0;
        $current = $startDate->copy()->startOfDay();
        $target = $endDate->copy()->startOfDay();

        while ($current->lt($target)) {
            $current->addDay();
            if (!$current->isWeekend()) {
                $days++;
            }
        }

        return $days;
    }
}
