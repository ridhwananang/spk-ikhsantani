<?php

namespace App\Models;

use App\Casts\PostgresTextArrayCast;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int|null $catalog_product_id
 * @property string $code
 * @property string $sku
 * @property string $name
 * @property string $category
 * @property string $unit
 * @property int $cost_price
 * @property int $selling_price
 * @property int $stock
 * @property int $min_stock
 * @property int $demand_score
 * @property int $data_completeness_score
 * @property list<string>|null $active_ingredient
 * @property list<string>|null $target_pests
 * @property string|null $product_info_source
 * @property string|null $notes
 * @property bool $is_active
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'catalog_product_id',
    'code',
    'sku',
    'name',
    'category',
    'unit',
    'cost_price',
    'selling_price',
    'stock',
    'min_stock',
    'demand_score',
    'data_completeness_score',
    'active_ingredient',
    'target_pests',
    'product_info_source',
    'notes',
    'is_active',
])]
class ArasAlternative extends Model
{
    protected $table = 'aras_alternatives';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'catalog_product_id' => 'integer',
            'cost_price' => 'integer',
            'selling_price' => 'integer',
            'stock' => 'integer',
            'min_stock' => 'integer',
            'demand_score' => 'integer',
            'data_completeness_score' => 'integer',
            'active_ingredient' => PostgresTextArrayCast::class,
            'target_pests' => PostgresTextArrayCast::class,
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<CatalogProduct, $this>
     */
    public function catalogProduct(): BelongsTo
    {
        return $this->belongsTo(CatalogProduct::class);
    }

    /**
     * @return HasMany<ArasScore, $this>
     */
    public function scores(): HasMany
    {
        return $this->hasMany(ArasScore::class, 'alternative_id');
    }

    public function isLowStock(): bool
    {
        return $this->stock <= $this->min_stock;
    }

    public function estimatedRestockQty(): int
    {
        return max(1, ($this->min_stock * 2) - $this->stock);
    }

    public function estimatedRestockCost(): int
    {
        return $this->estimatedRestockQty() * $this->cost_price;
    }

    public function unitMargin(): int
    {
        return max(1, $this->selling_price - $this->cost_price);
    }

    public function stockUrgencyRatio(): float
    {
        return round(($this->min_stock + 1) / ($this->stock + 1), 4);
    }
}
