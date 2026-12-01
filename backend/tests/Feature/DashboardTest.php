<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_dashboard_calculates_totals_from_real_records(): void
    {
        $user = User::factory()->create();
        $food = Category::factory()->for($user)->create(['type' => 'expense', 'name' => 'Food']);

        Transaction::factory()->for($user)->create([
            'type' => 'income', 'amount' => '1000.50', 'transaction_date' => now()->toDateString(),
        ]);
        Transaction::factory()->for($user)->create([
            'type' => 'expense', 'amount' => '250.25', 'category_id' => $food->id,
            'transaction_date' => now()->toDateString(),
        ]);
        Transaction::factory()->for($user)->create([
            'type' => 'expense', 'amount' => '49.75', 'category_id' => $food->id,
            'transaction_date' => now()->toDateString(),
        ]);

        Sanctum::actingAs($user);

        $response = $this->getJson('/api/dashboard')->assertOk();

        $this->assertSame('1000.50', $response->json('total_income'));
        $this->assertSame('300.00', $response->json('total_expense'));
        $this->assertSame('700.50', $response->json('balance'));

        $this->assertCount(6, $response->json('monthly'));

        $expenseByCategory = collect($response->json('expense_by_category'));
        $foodRow = $expenseByCategory->firstWhere('name', 'Food');
        $this->assertNotNull($foodRow);
        $this->assertSame('300.00', $foodRow['total']);

        $this->assertCount(3, $response->json('recent_transactions'));
    }

    public function test_dashboard_is_scoped_to_the_authenticated_user(): void
    {
        $user = User::factory()->create();
        $other = User::factory()->create();

        Transaction::factory()->for($other)->create([
            'type' => 'income', 'amount' => '9999.00',
        ]);

        Sanctum::actingAs($user);

        $response = $this->getJson('/api/dashboard')->assertOk();

        $this->assertSame('0.00', $response->json('total_income'));
        $this->assertSame('0.00', $response->json('total_expense'));
        $this->assertSame('0.00', $response->json('balance'));
        $this->assertCount(0, $response->json('recent_transactions'));
    }

    public function test_recent_transactions_are_limited_to_five(): void
    {
        $user = User::factory()->create();
        Transaction::factory()->for($user)->count(8)->create();
        Sanctum::actingAs($user);

        $response = $this->getJson('/api/dashboard')->assertOk();

        $this->assertCount(5, $response->json('recent_transactions'));
    }
}
