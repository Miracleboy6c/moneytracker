<?php

namespace App\Services;

use App\Models\User;

/**
 * Gives every brand-new account a sensible starter set of categories so the
 * app is useful immediately after registration. Users can edit or delete them.
 *
 * `icon` stores a Lucide icon name that the React frontend renders.
 */
class DefaultCategories
{
    /**
     * @var array<int, array{name: string, type: string, color: string, icon: string}>
     */
    private const DEFAULTS = [
        // Expenses
        ['name' => 'Food & Dining', 'type' => 'expense', 'color' => '#f97316', 'icon' => 'utensils'],
        ['name' => 'Transport', 'type' => 'expense', 'color' => '#3b82f6', 'icon' => 'car'],
        ['name' => 'Shopping', 'type' => 'expense', 'color' => '#ec4899', 'icon' => 'shopping-bag'],
        ['name' => 'Bills & Utilities', 'type' => 'expense', 'color' => '#f59e0b', 'icon' => 'zap'],
        ['name' => 'Health', 'type' => 'expense', 'color' => '#ef4444', 'icon' => 'heart-pulse'],
        ['name' => 'Entertainment', 'type' => 'expense', 'color' => '#8b5cf6', 'icon' => 'clapperboard'],
        ['name' => 'Education', 'type' => 'expense', 'color' => '#14b8a6', 'icon' => 'graduation-cap'],
        ['name' => 'Other', 'type' => 'expense', 'color' => '#64748b', 'icon' => 'more-horizontal'],

        // Income
        ['name' => 'Salary', 'type' => 'income', 'color' => '#16a34a', 'icon' => 'briefcase'],
        ['name' => 'Freelance', 'type' => 'income', 'color' => '#10b981', 'icon' => 'laptop'],
        ['name' => 'Investment', 'type' => 'income', 'color' => '#06b6d4', 'icon' => 'trending-up'],
        ['name' => 'Gifts', 'type' => 'income', 'color' => '#f472b6', 'icon' => 'gift'],
    ];

    /**
     * Create the default categories for the given user.
     */
    public static function seed(User $user): void
    {
        foreach (self::DEFAULTS as $category) {
            $user->categories()->create($category);
        }
    }
}
