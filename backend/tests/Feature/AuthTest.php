<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Sanctum only treats a request as stateful when it carries an Origin
     * header, which is exactly what the browser sends.
     */
    private function stateful()
    {
        return $this
            ->withHeader('Origin', 'http://localhost:5173')
            ->withHeader('Accept', 'application/json');
    }

    public function test_user_can_register_and_receives_default_categories(): void
    {
        $response = $this->stateful()->postJson('/api/register', [
            'name' => 'Alice',
            'email' => 'alice@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response
            ->assertCreated()
            ->assertJsonPath('data.email', 'alice@example.com')
            ->assertJsonPath('data.currency', 'USD')
            ->assertJsonMissingPath('data.password');

        $user = User::where('email', 'alice@example.com')->firstOrFail();

        $this->assertSame(12, $user->categories()->count());
        $this->assertTrue(Hash::check('password123', $user->password));
        $this->assertAuthenticatedAs($user);
    }

    public function test_registration_rejects_duplicate_email(): void
    {
        User::factory()->create(['email' => 'taken@example.com']);

        $this->stateful()->postJson('/api/register', [
            'name' => 'Alice',
            'email' => 'taken@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])->assertStatus(422)->assertJsonValidationErrors('email');
    }

    public function test_registration_rejects_short_password_and_mismatch(): void
    {
        $this->stateful()->postJson('/api/register', [
            'name' => 'Alice',
            'email' => 'alice@example.com',
            'password' => 'short',
            'password_confirmation' => 'different',
        ])->assertStatus(422)->assertJsonValidationErrors('password');
    }

    public function test_user_can_login_with_correct_credentials(): void
    {
        $user = User::factory()->create(['password' => 'secret123']);

        $this->stateful()->postJson('/api/login', [
            'email' => $user->email,
            'password' => 'secret123',
        ])->assertOk()->assertJsonPath('data.id', $user->id);

        $this->assertAuthenticatedAs($user);
    }

    public function test_login_fails_with_wrong_password(): void
    {
        $user = User::factory()->create(['password' => 'secret123']);

        $this->stateful()->postJson('/api/login', [
            'email' => $user->email,
            'password' => 'wrong-password',
        ])->assertStatus(422)->assertJsonValidationErrors('email');

        $this->assertGuest();
    }

    public function test_authenticated_user_can_logout(): void
    {
        $user = User::factory()->create();

        // Log in on the session ("web") guard.
        $this->actingAs($user);

        $this->stateful()->postJson('/api/logout')->assertNoContent();

        // The web/session guard is now cleared.
        $this->assertGuest('web');
    }

    public function test_guest_cannot_logout(): void
    {
        $this->stateful()->postJson('/api/logout')->assertUnauthorized();
    }

    public function test_guest_cannot_access_protected_endpoints(): void
    {
        $this->getJson('/api/user')->assertUnauthorized();
        $this->getJson('/api/transactions')->assertUnauthorized();
        $this->getJson('/api/categories')->assertUnauthorized();
        $this->getJson('/api/dashboard')->assertUnauthorized();
    }
}
