<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Transaction extends Model
{
    use HasFactory;

    /**
     * user_id is NOT mass assignable — it is always set from the
     * authenticated user so a client can never spoof ownership.
     *
     * @var list<string>
     */
    protected $fillable = [
        'category_id',
        'amount',
        'type',
        'description',
        'transaction_date',
    ];

    /**
     * Money is cast to a 2-decimal string so it never becomes a float.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'transaction_date' => 'date',
        ];
    }

    /**
     * The user who owns this transaction.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * The category of this transaction (may be null if the category
     * was deleted — the transaction itself is kept).
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }
}
