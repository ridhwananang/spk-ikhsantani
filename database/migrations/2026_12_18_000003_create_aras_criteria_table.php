<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('aras_criteria', function (Blueprint $table) {
            $table->id();
            $table->string('code', 16)->unique();
            $table->string('name');
            $table->string('attribute_type', 16); // benefit | cost
            $table->decimal('weight', 8, 4);
            $table->string('unit', 40)->nullable();
            $table->string('source_key', 40)->nullable(); // stock_urgency | unit_margin | cost_price | restock_cost | demand_score | data_completeness | manual
            $table->text('description')->nullable();
            $table->string('optimal_mode', 16)->default('auto'); // auto | manual
            $table->decimal('manual_optimal_value', 16, 4)->nullable();
            $table->unsignedInteger('sort_order')->default(1);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('aras_criteria');
    }
};
