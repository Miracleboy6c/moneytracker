<?php

namespace Database\Seeders;

use App\Models\User;
use App\Services\DefaultCategories;
use Illuminate\Database\Seeder;

/**
 * Creates a ready-to-explore demo account with realistic data so the
 * dashboard and charts have something to show immediately.
 *
 *   Email:    demo@moneytrack.test
 *   Password: password
 */
class DemoUserSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::factory()->create([
            'name' => 'Demo User',
            'email' => 'demo@moneytrack.test',
            'password' => 'password',
            'currency' => 'USD',
        ]);

        DefaultCategories::seed($user);

        $categories = $user->categories()->get()->keyBy('name');

        /** @var array<string, array{min: int, max: int, notes: list<string>}> $expensePlan */
        $expensePlan = [
            'Food & Dining' => ['min' => 8, 'max' => 60, 'notes' => ['Lunch', 'Coffee', 'Groceries', 'Dinner out']],
            'Transport' => ['min' => 2, 'max' => 25, 'notes' => ['Fuel', 'Bus fare', 'Grab ride', 'Parking']],
            'Shopping' => ['min' => 15, 'max' => 120, 'notes' => ['Clothes', 'Headphones', 'Home items']],
            'Bills & Utilities' => ['min' => 30, 'max' => 90, 'notes' => ['Electricity', 'Internet', 'Water bill']],
            'Health' => ['min' => 10, 'max' => 80, 'notes' => ['Pharmacy', 'Doctor visit', 'Gym membership']],
            'Entertainment' => ['min' => 8, 'max' => 45, 'notes' => ['Cinema', 'Streaming subscription', 'Concert']],
            'Education' => ['min' => 20, 'max' => 150, 'notes' => ['Online course', 'Books']],
            'Other' => ['min' => 5, 'max' => 40, 'notes' => ['Miscellaneous']],
        ];

        $now = now();

        // Build six months of history (current month included) so the
        // dashboard chart is fully populated.
        for ($monthsAgo = 5; $monthsAgo >= 0; $monthsAgo--) {
            $month = $now->copy()->startOfMonth()->subMonthsNoOverflow($monthsAgo);

            // Salary on the 1st of every month.
            $user->transactions()->create([
                'category_id' => $categories['Salary']->id,
                'amount' => 2500.00,
                'type' => 'income',
                'description' => 'Monthly salary',
                'transaction_date' => $month->copy()->day(1)->toDateString(),
            ]);

            // Occasional freelance income (never dated in the future).
            if ($monthsAgo % 2 === 0) {
                $freelanceDay = $monthsAgo === 0 ? min(15, $now->day) : 15;

                $user->transactions()->create([
                    'category_id' => $categories['Freelance']->id,
                    'amount' => fake()->randomFloat(2, 150, 600),
                    'type' => 'income',
                    'description' => 'Freelance project',
                    'transaction_date' => $month->copy()->day($freelanceDay)->toDateString(),
                ]);
            }

            // Several expenses spread through the month.
            $expenseCount = fake()->numberBetween(14, 20);

            for ($i = 0; $i < $expenseCount; $i++) {
                $categoryName = fake()->randomElement(array_keys($expensePlan));
                $plan = $expensePlan[$categoryName];

                // Never create a transaction in the future.
                $day = fake()->numberBetween(1, 28);
                if ($monthsAgo === 0 && $day > $now->day) {
                    $day = $now->day;
                }

                $user->transactions()->create([
                    'category_id' => $categories[$categoryName]->id,
                    'amount' => fake()->randomFloat(2, $plan['min'], $plan['max']),
                    'type' => 'expense',
                    'description' => fake()->randomElement($plan['notes']),
                    'transaction_date' => $month->copy()->day($day)->toDateString(),
                ]);
            }
        }
    }
}
