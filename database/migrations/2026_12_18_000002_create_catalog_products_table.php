<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('catalog_products', function (Blueprint $table) {
            $table->id();
            $table->string('sku')->unique();
            $table->string('name');
            $table->string('category')->index();
            $table->string('unit');
            $table->unsignedBigInteger('cost_price')->nullable();
            $table->unsignedBigInteger('selling_price');
            $table->unsignedInteger('stock')->default(0)->index();
            $table->unsignedInteger('min_stock')->default(0);
            $table->text('active_ingredient')->nullable();
            $table->text('target_pests')->nullable();
            $table->text('product_info_source')->nullable();
            $table->boolean('is_cost_price_estimated')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('catalog_products');
    }
};
