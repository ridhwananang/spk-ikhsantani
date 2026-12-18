<?php

namespace App\Models;

use App\Casts\PostgresTextArrayCast;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $sku
 * @property string $name
 * @property string $category
 * @property string $unit
 * @property int|null $cost_price
 * @property int $selling_price
 * @property int $stock
 * @property int $min_stock
 * @property list<string>|null $active_ingredient
 * @property list<string>|null $target_pests
 * @property string|null $product_info_source
 * @property bool $is_cost_price_estimated
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'sku',
    'name',
    'category',
    'unit',
    'cost_price',
    'selling_price',
    'stock',
    'min_stock',
    'active_ingredient',
    'target_pests',
    'product_info_source',
    'is_cost_price_estimated',
])]
class CatalogProduct extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'cost_price' => 'integer',
            'selling_price' => 'integer',
            'stock' => 'integer',
            'min_stock' => 'integer',
            'active_ingredient' => PostgresTextArrayCast::class,
            'target_pests' => PostgresTextArrayCast::class,
            'is_cost_price_estimated' => 'boolean',
        ];
    }

    /**
     * @return HasMany<ArasAlternative, $this>
     */
    public function arasAlternatives(): HasMany
    {
        return $this->hasMany(ArasAlternative::class);
    }
}
