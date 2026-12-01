<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transactions', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')->constrained()->cascadeOnDelete();

            // If a category is deleted, the transaction is KEPT and simply
            // becomes "uncategorized" (category_id = NULL). Financial history
            // is never silently destroyed.
            $table->foreignId('category_id')->nullable()->constrained()->nullOnDelete();

            // DECIMAL, never FLOAT — money must be exact.
            $table->decimal('amount', 12, 2);
            $table->enum('type', ['income', 'expense']);
            $table->text('description')->nullable();
            $table->date('transaction_date');

            $table->timestamps();

            // Indexes for the filters the UI uses most: date ranges,
            // type filtering and category filtering.
            $table->index(['user_id', 'transaction_date']);
            $table->index(['user_id', 'type']);
            $table->index(['user_id', 'category_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transactions');
    }
};
