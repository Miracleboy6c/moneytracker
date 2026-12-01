<?php

namespace App\Http\Controllers;

use App\Http\Resources\TransactionResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Aggregated numbers for the dashboard. Everything is scoped to the
 * authenticated user, and all money math is done from their real records.
 */
class DashboardController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $user = $request->user();

        // ---- Totals -------------------------------------------------
        $totals = $user->transactions()
            ->selectRaw("COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as total_income")
            ->selectRaw("COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as total_expense")
            ->first();

        $income = (string) $totals->total_income;
        $expense = (string) $totals->total_expense;
        // bcmath keeps exact decimal math (no float rounding errors).
        $balance = bcsub($income, $expense, 2);

        // ---- Last 6 months, income vs expense -----------------------
        $thisMonth = now()->startOfMonth();

        $buckets = [];
        for ($i = 5; $i >= 0; $i--) {
            $month = $thisMonth->copy()->subMonthsNoOverflow($i);
            $buckets[$month->format('Y-m')] = [
                'month' => $month->format('Y-m'),
                'label' => $month->format('M'),
                'income' => 0.0,
                'expense' => 0.0,
            ];
        }

        $recentMonths = $user->transactions()
            ->whereDate('transaction_date', '>=', $thisMonth->copy()->subMonthsNoOverflow(5)->toDateString())
            ->get(['type', 'amount', 'transaction_date']);

        foreach ($recentMonths as $row) {
            $key = $row->transaction_date->format('Y-m');

            if (! isset($buckets[$key])) {
                continue;
            }

            $amount = (float) $row->amount;
            $buckets[$key][$row->type === 'income' ? 'income' : 'expense'] += $amount;
        }

        $monthly = array_map(static function (array $bucket): array {
            $bucket['income'] = round($bucket['income'], 2);
            $bucket['expense'] = round($bucket['expense'], 2);

            return $bucket;
        }, array_values($buckets));

        // ---- Expense distribution by category -----------------------
        $expenseByCategory = $user->categories()
            ->where('type', 'expense')
            ->withSum(['transactions as total' => fn ($query) => $query->where('type', 'expense')], 'amount')
            ->get()
            ->filter(fn ($category) => (float) $category->total > 0)
            ->map(fn ($category) => [
                'category_id' => $category->id,
                'name' => $category->name,
                'color' => $category->color,
                'icon' => $category->icon,
                'total' => number_format((float) $category->total, 2, '.', ''),
            ])
            ->values();

        $uncategorized = (float) $user->transactions()
            ->where('type', 'expense')
            ->whereNull('category_id')
            ->sum('amount');

        if ($uncategorized > 0) {
            $expenseByCategory->push([
                'category_id' => null,
                'name' => 'Uncategorized',
                'color' => '#94a3b8',
                'icon' => null,
                'total' => number_format($uncategorized, 2, '.', ''),
            ]);
        }

        // ---- Recent transactions ------------------------------------
        $recent = $user->transactions()
            ->with('category')
            ->orderByDesc('transaction_date')
            ->orderByDesc('id')
            ->limit(5)
            ->get();

        return response()->json([
            'currency' => $user->currency,
            'total_income' => number_format((float) $income, 2, '.', ''),
            'total_expense' => number_format((float) $expense, 2, '.', ''),
            'balance' => $balance,
            'monthly' => $monthly,
            'expense_by_category' => $expenseByCategory,
            'recent_transactions' => TransactionResource::collection($recent)->resolve($request),
        ]);
    }
}
