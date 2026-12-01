<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Adds a display/entry currency preference to each user.
     * Amounts are stored as plain decimals in whatever currency the
     * user works with; this column only controls how they are formatted.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->enum('currency', ['USD', 'KHR'])->default('USD')->after('password');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('currency');
        });
    }
};
