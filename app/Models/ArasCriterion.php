<?php

namespace App\Models;

use App\Enums\CriterionType;
use App\Enums\OptimalMode;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $code
 * @property string $name
 * @property CriterionType $attribute_type
 * @property float $weight
 * @property string|null $unit
 * @property string|null $source_key
 * @property string|null $description
 * @property OptimalMode $optimal_mode
 * @property float|null $manual_optimal_value
 * @property int $sort_order
 * @property bool $is_active
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'code',
    'name',
    'attribute_type',
    'weight',
    'unit',
    'source_key',
    'description',
    'optimal_mode',
    'manual_optimal_value',
    'sort_order',
    'is_active',
])]
class ArasCriterion extends Model
{
    protected $table = 'aras_criteria';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'attribute_type' => CriterionType::class,
            'weight' => 'float',
            'optimal_mode' => OptimalMode::class,
            'manual_optimal_value' => 'float',
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return HasMany<ArasScore, $this>
     */
    public function scores(): HasMany
    {
        return $this->hasMany(ArasScore::class, 'criterion_id');
    }
}
