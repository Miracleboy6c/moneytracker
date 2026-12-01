<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     *
     * Running `php artisan migrate:fresh --seed` creates the demo account
     * (demo@moneytrack.test / password) with four months of transactions.
     */
    public function run(): void
    {
        $this->call(DemoUserSeeder::class);
    }
}
