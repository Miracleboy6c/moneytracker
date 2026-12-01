<?php

namespace App\Http\Requests;

use App\Models\Category;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Validation shared by creating and updating a transaction.
 */
class TransactionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            // Up to 10 digits before the point and at most 2 decimals.
            'amount' => ['required', 'numeric', 'gt:0', 'regex:/^\d{1,10}(\.\d{1,2})?$/'],
            'type' => ['required', Rule::in(['income', 'expense'])],
            'category_id' => [
                'nullable', 'integer',
                // The category must belong to THIS user — never trust a raw id.
                Rule::exists('categories', 'id')
                    ->where(fn ($query) => $query->where('user_id', $this->user()->id)),
            ],
            'description' => ['nullable', 'string', 'max:1000'],
            'transaction_date' => ['required', 'date_format:Y-m-d'],
        ];
    }

    /**
     * Second pass: the chosen category's type must match the transaction type.
     * (e.g. you cannot book an expense under the "Salary" income category)
     *
     * @return array<int, callable>
     */
    public function after(): array
    {
        return [
            function (Validator $validator) {
                if ($validator->errors()->isNotEmpty() || ! $this->filled('category_id')) {
                    return;
                }

                // Ownership is already guaranteed by the exists rule above.
                $category = Category::find($this->input('category_id'));

                if ($category && $category->type !== $this->input('type')) {
                    $validator->errors()->add(
                        'category_id',
                        'The selected category does not match the transaction type.'
                    );
                }
            },
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'amount.regex' => 'Enter a positive amount with at most 2 decimal places.',
        ];
    }
}
