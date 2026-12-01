<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\DefaultCategories;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

/**
 * Handles the SPA authentication flow using Laravel Sanctum *stateful*
 * (cookie) sessions — no API tokens are issued or stored in the browser.
 *
 * Flow:
 *  1. React calls GET /sanctum/csrf-cookie to receive the CSRF cookie.
 *  2. React posts credentials to /api/login; Laravel starts a session.
 *  3. The browser automatically sends the session cookie (HttpOnly) on
 *     every later request, and Axios sends the CSRF token header.
 */
class AuthController extends Controller
{
    /**
     * Create a new account, give it starter categories, and sign in.
     */
    public function register(RegisterRequest $request): JsonResponse
    {
        $user = User::create($request->validated());

        DefaultCategories::seed($user);

        Auth::login($user);
        $request->session()->regenerate();

        return (new UserResource($user->refresh()))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    /**
     * Sign in an existing user.
     */
    public function login(LoginRequest $request): UserResource
    {
        if (! Auth::attempt($request->only('email', 'password'))) {
            // Return a 422 so the frontend can show the error on the field.
            throw ValidationException::withMessages([
                'email' => __('auth.failed'),
            ]);
        }

        // Prevents session fixation attacks.
        $request->session()->regenerate();

        return new UserResource($request->user());
    }

    /**
     * Sign out and destroy the session.
     */
    public function logout(Request $request): Response
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->noContent();
    }

    /**
     * Return the currently authenticated user.
     */
    public function user(Request $request): UserResource
    {
        return new UserResource($request->user());
    }
}
