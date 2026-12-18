<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $aras_run_id
 * @property int|null $alternative_id
 * @property int $rank
 * @property string $alternative_code
 * @property string $alternative_name
 * @property string $category
 * @property float $optimality_s
 * @property float $utility_k
 * @property string $priority_label
 * @property int $estimated_restock_cost
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'aras_run_id',
    'alternative_id',
    'rank',
    'alternative_code',
    'alternative_name',
    'category',
    'optimality_s',
    'utility_k',
    'priority_label',
    'estimated_restock_cost',
])]
class ArasResult extends Model
{
    protected $table = 'aras_results';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'aras_run_id' => 'integer',
            'alternative_id' => 'integer',
            'rank' => 'integer',
            'optimality_s' => 'float',
            'utility_k' => 'float',
            'estimated_restock_cost' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<ArasRun, $this>
     */
    public function run(): BelongsTo
    {
        return $this->belongsTo(ArasRun::class, 'aras_run_id');
    }

    /**
     * @return BelongsTo<ArasAlternative, $this>
     */
    public function alternative(): BelongsTo
    {
        return $this->belongsTo(ArasAlternative::class, 'alternative_id');
    }
}
