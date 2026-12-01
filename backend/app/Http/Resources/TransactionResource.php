<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\Transaction
 */
class TransactionResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'amount' => $this->amount, // decimal string, e.g. "42.50"
            'type' => $this->type,
            'description' => $this->description,
            'transaction_date' => $this->transaction_date?->toDateString(),
            'category_id' => $this->category_id,
            // Included only when the relationship was eager-loaded.
            'category' => new CategoryResource($this->whenLoaded('category')),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
