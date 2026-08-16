<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->enum('role', ['pelapor', 'admin_instansi', 'super_admin'])->default('pelapor')->after('email');
            $table->foreignId('instansi_id')->nullable()->constrained('instansi')->nullOnDelete()->after('role');
            $table->string('no_hp', 20)->nullable()->after('instansi_id');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['instansi_id']);
            $table->dropColumn(['role', 'instansi_id', 'no_hp']);
        });
    }
};
