<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $admin = User::query()->firstOrNew(['email' => 'admin@gmail.com']);

        if (! $admin->exists) {
            $admin->forceFill([
                'name' => 'Admin IkhsanTani',
                'password' => 'password',
                'email_verified_at' => now(),
            ])->save();
        }

        $this->call(ArasDatasetSeeder::class);
    }
}
