<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('aras_runs', function (Blueprint $table) {
            $table->id();
            $table->string('run_code')->unique();
            $table->string('title');
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('optimal_mode', 16)->default('auto');
            $table->unsignedInteger('alternatives_count');
            $table->unsignedInteger('criteria_count');
            $table->decimal('s0_value', 16, 8);
            $table->string('top_alternative_code', 16);
            $table->string('top_alternative_name');
            $table->decimal('top_utility_k', 16, 8);
            $table->json('payload');
            $table->timestamp('computed_at');
            $table->timestamps();
        });

        Schema::create('aras_results', function (Blueprint $table) {
            $table->id();
            $table->foreignId('aras_run_id')->constrained('aras_runs')->cascadeOnDelete();
            $table->foreignId('alternative_id')->nullable()->constrained('aras_alternatives')->nullOnDelete();
            $table->unsignedInteger('rank');
            $table->string('alternative_code', 16);
            $table->string('alternative_name');
            $table->string('category');
            $table->decimal('optimality_s', 16, 8);
            $table->decimal('utility_k', 16, 8);
            $table->string('priority_label', 40);
            $table->unsignedBigInteger('estimated_restock_cost');
            $table->timestamps();

            $table->index(['aras_run_id', 'rank']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('aras_results');
        Schema::dropIfExists('aras_runs');
    }
};
