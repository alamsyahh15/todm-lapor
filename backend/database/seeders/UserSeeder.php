<?php

namespace Database\Seeders;

use App\Models\Instansi;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $kemenpan = Instansi::where('kode_instansi', 'KEMENPANRB')->first();
        $pu = Instansi::where('kode_instansi', 'KEMENPU')->first();
        $dki = Instansi::where('kode_instansi', 'PEMPROV_DKI')->first();

        // Super Admin KemenPAN-RB
        User::updateOrCreate(
            ['email' => 'admin@lapor.go.id'],
            [
                'name' => 'Super Admin KemenPAN-RB',
                'password' => Hash::make('password123'),
                'role' => 'super_admin',
                'instansi_id' => $kemenpan?->id,
                'no_hp' => '081234567890',
            ]
        );

        // Admin Instansi PU
        User::updateOrCreate(
            ['email' => 'admin.pu@pu.go.id'],
            [
                'name' => 'Admin Dinas PUPR',
                'password' => Hash::make('password123'),
                'role' => 'admin_instansi',
                'instansi_id' => $pu?->id,
                'no_hp' => '081298765432',
            ]
        );

        // Admin Instansi DKI
        User::updateOrCreate(
            ['email' => 'admin.dki@jakarta.go.id'],
            [
                'name' => 'Admin Pemprov DKI Jakarta',
                'password' => Hash::make('password123'),
                'role' => 'admin_instansi',
                'instansi_id' => $dki?->id,
                'no_hp' => '081311223344',
            ]
        );

        // Pelapor Publik Demo
        User::updateOrCreate(
            ['email' => 'budi.santoso@gmail.com'],
            [
                'name' => 'Budi Santoso',
                'password' => Hash::make('password123'),
                'role' => 'pelapor',
                'instansi_id' => null,
                'no_hp' => '085712345678',
            ]
        );
    }
}
