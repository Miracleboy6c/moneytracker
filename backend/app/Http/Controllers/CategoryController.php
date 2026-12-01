<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCategoryRequest;
use App\Http\Requests\UpdateCategoryRequest;
use App\Http\Resources\CategoryResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class CategoryController extends Controller
{
    /**
     * List the authenticated user's categories.
     * Optional filter: ?type=income|expense
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = $request->user()
            ->categories()
            ->withCount('transactions');

        if (in_array($request->query('type'), ['income', 'expense'], true)) {
            $query->where('type', $request->query('type'));
        }

        return CategoryResource::collection(
            $query->orderBy('type')->orderBy('name')->get()
        );
    }

    public function store(StoreCategoryRequest $request): JsonResponse
    {
        // user_id comes from the session, never from the request body.
        $category = $request->user()
            ->categories()
            ->create($request->validated());

        return (new CategoryResource($category->loadCount('transactions')))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    /**
     * Show one category — scoped to the owner (others get a 404).
     */
    public function show(Request $request, int $category): CategoryResource
    {
        $model = $request->user()
            ->categories()
            ->withCount('transactions')
            ->findOrFail($category);

        return new CategoryResource($model);
    }

    public function update(UpdateCategoryRequest $request, int $category): CategoryResource
    {
        $model = $request->user()->categories()->findOrFail($category);

        $model->update($request->validated());

        return new CategoryResource($model->loadCount('transactions'));
    }

    /**
     * Delete a category. Its transactions are preserved by the database:
     * the foreign key uses ON DELETE SET NULL, so they become "Uncategorized".
     */
    public function destroy(Request $request, int $category): Response
    {
        $model = $request->user()->categories()->findOrFail($category);

        $model->delete();

        return response()->noContent();
    }
}
