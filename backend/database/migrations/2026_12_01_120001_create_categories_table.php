<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();

            // Deleting a user removes their categories automatically.
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();

            $table->string('name', 100);
            $table->enum('type', ['income', 'expense']);
            $table->string('color', 20)->nullable();
            $table->string('icon', 50)->nullable();

            $table->timestamps();

            // A user cannot create two categories with the same name and type.
            $table->unique(['user_id', 'name', 'type']);

            // Speeds up "list my expense/income categories" queries.
            $table->index(['user_id', 'type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('categories');
    }
};
