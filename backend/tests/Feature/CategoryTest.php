<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CategoryTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_sees_only_their_own_categories(): void
    {
        $user = User::factory()->create();
        Category::factory()->for($user)->create(['name' => 'Mine']);
        Category::factory()->create(['name' => 'Theirs']);

        Sanctum::actingAs($user);

        $response = $this->getJson('/api/categories')->assertOk();

        $names = collect($response->json('data'))->pluck('name');

        $this->assertTrue($names->contains('Mine'));
        $this->assertFalse($names->contains('Theirs'));
    }

    public function test_user_can_create_a_category(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->postJson('/api/categories', [
            'name' => 'Groceries',
            'type' => 'expense',
            'color' => '#FF0000',
            'icon' => 'utensils',
        ])->assertCreated()->assertJsonPath('data.name', 'Groceries');

        $this->assertDatabaseHas('categories', [
            'user_id' => $user->id,
            'name' => 'Groceries',
        ]);
    }

    public function test_category_requires_valid_data(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->postJson('/api/categories', [
            'name' => '',
            'type' => 'other',
            'color' => 'not-a-color',
        ])->assertStatus(422)->assertJsonValidationErrors(['name', 'type', 'color']);
    }

    public function test_duplicate_name_and_type_is_rejected(): void
    {
        $user = User::factory()->create();
        Category::factory()->for($user)->create(['name' => 'Food', 'type' => 'expense']);
        Sanctum::actingAs($user);

        $this->postJson('/api/categories', [
            'name' => 'Food',
            'type' => 'expense',
        ])->assertStatus(422)->assertJsonValidationErrors('name');
    }

    public function test_user_can_update_their_category(): void
    {
        $user = User::factory()->create();
        $category = Category::factory()->for($user)->create(['name' => 'Old', 'type' => 'expense']);
        Sanctum::actingAs($user);

        $this->putJson("/api/categories/{$category->id}", [
            'name' => 'Renamed',
            'type' => 'income',
        ])->assertOk()->assertJsonPath('data.name', 'Renamed');

        $this->assertDatabaseHas('categories', ['id' => $category->id, 'name' => 'Renamed']);
    }

    public function test_deleting_a_category_keeps_its_transactions(): void
    {
        $user = User::factory()->create();
        $category = Category::factory()->for($user)->create(['type' => 'expense']);
        $transaction = Transaction::factory()->for($user)->create([
            'category_id' => $category->id,
            'type' => 'expense',
        ]);

        Sanctum::actingAs($user);

        $this->deleteJson("/api/categories/{$category->id}")->assertNoContent();

        $this->assertDatabaseMissing('categories', ['id' => $category->id]);
        $this->assertDatabaseHas('transactions', ['id' => $transaction->id, 'category_id' => null]);
    }

    public function test_user_cannot_access_another_users_category(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();
        $category = Category::factory()->for($owner)->create();

        Sanctum::actingAs($intruder);

        $this->getJson("/api/categories/{$category->id}")->assertNotFound();
        $this->putJson("/api/categories/{$category->id}", [
            'name' => 'Hacked',
            'type' => 'expense',
        ])->assertNotFound();
        $this->deleteJson("/api/categories/{$category->id}")->assertNotFound();

        $this->assertDatabaseHas('categories', ['id' => $category->id, 'name' => $category->name]);
    }
}
