<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class TransactionTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_create_a_transaction(): void
    {
        $user = User::factory()->create();
        $category = Category::factory()->for($user)->create(['type' => 'expense']);
        Sanctum::actingAs($user);

        $this->postJson('/api/transactions', [
            'amount' => '42.50',
            'type' => 'expense',
            'category_id' => $category->id,
            'description' => 'Lunch',
            'transaction_date' => '2026-01-15',
        ])->assertCreated()->assertJsonPath('data.amount', '42.50');

        $this->assertDatabaseHas('transactions', [
            'user_id' => $user->id,
            'amount' => 42.50,
            'description' => 'Lunch',
        ]);
    }

    public function test_user_id_from_client_is_ignored(): void
    {
        $user = User::factory()->create();
        $other = User::factory()->create();
        Sanctum::actingAs($user);

        $this->postJson('/api/transactions', [
            'amount' => '10.00',
            'type' => 'income',
            'transaction_date' => '2026-01-15',
            'user_id' => $other->id, // attempted spoof
        ])->assertCreated();

        $this->assertDatabaseHas('transactions', [
            'amount' => 10.00,
            'user_id' => $user->id,
        ]);
        $this->assertDatabaseMissing('transactions', ['user_id' => $other->id]);
    }

    public function test_cannot_use_another_users_category(): void
    {
        $user = User::factory()->create();
        $other = User::factory()->create();
        $foreignCategory = Category::factory()->for($other)->create(['type' => 'expense']);
        Sanctum::actingAs($user);

        $this->postJson('/api/transactions', [
            'amount' => '10.00',
            'type' => 'expense',
            'category_id' => $foreignCategory->id,
            'transaction_date' => '2026-01-15',
        ])->assertStatus(422)->assertJsonValidationErrors('category_id');
    }

    public function test_category_type_must_match_transaction_type(): void
    {
        $user = User::factory()->create();
        $incomeCategory = Category::factory()->for($user)->create(['type' => 'income']);
        Sanctum::actingAs($user);

        $this->postJson('/api/transactions', [
            'amount' => '10.00',
            'type' => 'expense',
            'category_id' => $incomeCategory->id,
            'transaction_date' => '2026-01-15',
        ])->assertStatus(422)->assertJsonValidationErrors('category_id');
    }

    public function test_amount_must_be_positive_with_at_most_two_decimals(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->postJson('/api/transactions', [
            'amount' => '0',
            'type' => 'expense',
            'transaction_date' => '2026-01-15',
        ])->assertStatus(422)->assertJsonValidationErrors('amount');

        $this->postJson('/api/transactions', [
            'amount' => '12.345',
            'type' => 'expense',
            'transaction_date' => '2026-01-15',
        ])->assertStatus(422)->assertJsonValidationErrors('amount');

        $this->postJson('/api/transactions', [
            'amount' => '10.00',
            'type' => 'expense',
            'transaction_date' => 'not-a-date',
        ])->assertStatus(422)->assertJsonValidationErrors('transaction_date');
    }

    public function test_index_returns_only_the_users_transactions(): void
    {
        $user = User::factory()->create();
        $other = User::factory()->create();

        Transaction::factory()->for($user)->count(3)->create();
        Transaction::factory()->for($other)->count(2)->create();

        Sanctum::actingAs($user);

        $response = $this->getJson('/api/transactions')->assertOk();

        $this->assertSame(3, $response->json('meta.total'));
    }

    public function test_transactions_can_be_filtered(): void
    {
        $user = User::factory()->create();
        $food = Category::factory()->for($user)->create(['type' => 'expense']);
        $salary = Category::factory()->for($user)->create(['type' => 'income']);

        Transaction::factory()->for($user)->create([
            'type' => 'expense', 'category_id' => $food->id,
            'description' => 'Groceries run', 'transaction_date' => '2026-01-10', 'amount' => 20,
        ]);
        Transaction::factory()->for($user)->create([
            'type' => 'income', 'category_id' => $salary->id,
            'description' => 'Monthly pay', 'transaction_date' => '2026-02-01', 'amount' => 500,
        ]);

        Sanctum::actingAs($user);

        $this->getJson('/api/transactions?type=expense')
            ->assertOk()->assertJsonPath('meta.total', 1);

        $this->getJson("/api/transactions?category_id={$salary->id}")
            ->assertOk()->assertJsonPath('meta.total', 1);

        $this->getJson('/api/transactions?search=Groceries')
            ->assertOk()->assertJsonPath('meta.total', 1);

        $this->getJson('/api/transactions?start_date=2026-01-01&end_date=2026-01-31')
            ->assertOk()->assertJsonPath('meta.total', 1);

        $this->getJson('/api/transactions?start_date=2026-01-01&end_date=2026-02-28')
            ->assertOk()->assertJsonPath('meta.total', 2);
    }

    public function test_transactions_are_paginated(): void
    {
        $user = User::factory()->create();
        Transaction::factory()->for($user)->count(15)->create();
        Sanctum::actingAs($user);

        $first = $this->getJson('/api/transactions?per_page=10&page=1')->assertOk();
        $this->assertCount(10, $first->json('data'));
        $this->assertSame(15, $first->json('meta.total'));
        $this->assertSame(2, $first->json('meta.last_page'));

        $second = $this->getJson('/api/transactions?per_page=10&page=2')->assertOk();
        $this->assertCount(5, $second->json('data'));
    }

    public function test_user_can_update_a_transaction(): void
    {
        $user = User::factory()->create();
        $transaction = Transaction::factory()->for($user)->create([
            'amount' => 10, 'type' => 'expense',
        ]);
        Sanctum::actingAs($user);

        $this->putJson("/api/transactions/{$transaction->id}", [
            'amount' => '99.99',
            'type' => 'income',
            'transaction_date' => '2026-03-01',
            'description' => 'Updated',
        ])->assertOk()->assertJsonPath('data.amount', '99.99');

        $this->assertDatabaseHas('transactions', [
            'id' => $transaction->id,
            'amount' => 99.99,
            'type' => 'income',
        ]);
    }

    public function test_user_can_delete_a_transaction(): void
    {
        $user = User::factory()->create();
        $transaction = Transaction::factory()->for($user)->create();
        Sanctum::actingAs($user);

        $this->deleteJson("/api/transactions/{$transaction->id}")->assertNoContent();

        $this->assertDatabaseMissing('transactions', ['id' => $transaction->id]);
    }

    public function test_user_cannot_access_another_users_transaction(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();
        $transaction = Transaction::factory()->for($owner)->create();

        Sanctum::actingAs($intruder);

        $this->getJson("/api/transactions/{$transaction->id}")->assertNotFound();
        $this->putJson("/api/transactions/{$transaction->id}", [
            'amount' => '1.00',
            'type' => 'expense',
            'transaction_date' => '2026-01-01',
        ])->assertNotFound();
        $this->deleteJson("/api/transactions/{$transaction->id}")->assertNotFound();

        $this->assertDatabaseHas('transactions', ['id' => $transaction->id]);
    }
}
