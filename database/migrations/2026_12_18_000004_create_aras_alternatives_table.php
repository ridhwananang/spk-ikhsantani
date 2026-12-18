<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('aras_alternatives', function (Blueprint $table) {
            $table->id();
            $table->foreignId('catalog_product_id')->nullable()->constrained('catalog_products')->nullOnDelete();
            $table->string('code', 16)->unique();
            $table->string('sku');
            $table->string('name');
            $table->string('category')->index();
            $table->string('unit');
            $table->unsignedBigInteger('cost_price');
            $table->unsignedBigInteger('selling_price');
            $table->unsignedInteger('stock')->default(0);
            $table->unsignedInteger('min_stock')->default(1);
            $table->unsignedTinyInteger('demand_score')->default(3);
            $table->unsignedTinyInteger('data_completeness_score')->default(1);
            $table->text('active_ingredient')->nullable();
            $table->text('target_pests')->nullable();
            $table->text('product_info_source')->nullable();
            $table->text('notes')->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('aras_alternatives');
    }
};
