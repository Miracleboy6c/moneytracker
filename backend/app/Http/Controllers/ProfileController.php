<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateProfileRequest;
use App\Http\Resources\UserResource;
use Illuminate\Http\Request;

class ProfileController extends Controller
{
    /**
     * Update the authenticated user's name, currency preference or password.
     */
    public function update(UpdateProfileRequest $request): UserResource
    {
        $user = $request->user();
        $data = $request->validated();

        if (array_key_exists('name', $data)) {
            $user->name = $data['name'];
        }

        if (array_key_exists('currency', $data)) {
            $user->currency = $data['currency'];
        }

        if (! empty($data['password'])) {
            // The User model's `password => hashed` cast hashes it automatically.
            $user->password = $data['password'];
        }

        $user->save();

        return new UserResource($user);
    }
}
