<?php

namespace App\Http\Controllers;

use App\Http\Requests\TransactionRequest;
use App\Http\Resources\TransactionResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Validation\Rule;

class TransactionController extends Controller
{
    /**
     * List the authenticated user's transactions with filtering + pagination.
     *
     * Supported query params:
     *   type=income|expense
     *   category_id=1
     *   start_date=2026-01-01 & end_date=2026-01-31
     *   search=food
     *   per_page=10 & page=1
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $filters = $request->validate([
            'type' => ['nullable', Rule::in(['income', 'expense'])],
            'category_id' => ['nullable', 'integer'],
            'start_date' => ['nullable', 'date_format:Y-m-d'],
            'end_date' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:start_date'],
            'search' => ['nullable', 'string', 'max:100'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
            'page' => ['nullable', 'integer', 'min:1'],
        ]);

        // Always start from the user's own transactions — never a global query.
        $query = $request->user()->transactions()->with('category');

        if (! empty($filters['type'])) {
            $query->where('type', $filters['type']);
        }

        if (! empty($filters['category_id'])) {
            $query->where('category_id', $filters['category_id']);
        }

        if (! empty($filters['start_date'])) {
            $query->whereDate('transaction_date', '>=', $filters['start_date']);
        }

        if (! empty($filters['end_date'])) {
            $query->whereDate('transaction_date', '<=', $filters['end_date']);
        }

        if (! empty($filters['search'])) {
            // Parameter-bound, so this cannot be SQL injection.
            $query->where('description', 'like', '%'.$filters['search'].'%');
        }

        $perPage = (int) ($filters['per_page'] ?? 10);

        $paginator = $query
            ->orderByDesc('transaction_date')
            ->orderByDesc('id')
            ->paginate($perPage)
            ->withQueryString();

        return TransactionResource::collection($paginator);
    }

    public function store(TransactionRequest $request): JsonResponse
    {
        $transaction = $request->user()
            ->transactions()
            ->create($request->validated());

        return (new TransactionResource($transaction->load('category')))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    public function show(Request $request, int $transaction): TransactionResource
    {
        $model = $request->user()
            ->transactions()
            ->with('category')
            ->findOrFail($transaction);

        return new TransactionResource($model);
    }

    public function update(TransactionRequest $request, int $transaction): TransactionResource
    {
        $model = $request->user()->transactions()->findOrFail($transaction);

        $model->update($request->validated());

        return new TransactionResource($model->load('category'));
    }

    public function destroy(Request $request, int $transaction): Response
    {
        $model = $request->user()->transactions()->findOrFail($transaction);

        $model->delete();

        return response()->noContent();
    }
}
