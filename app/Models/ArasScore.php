<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $alternative_id
 * @property int $criterion_id
 * @property float $value
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'alternative_id',
    'criterion_id',
    'value',
])]
class ArasScore extends Model
{
    protected $table = 'aras_scores';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'alternative_id' => 'integer',
            'criterion_id' => 'integer',
            'value' => 'float',
        ];
    }

    /**
     * @return BelongsTo<ArasAlternative, $this>
     */
    public function alternative(): BelongsTo
    {
        return $this->belongsTo(ArasAlternative::class, 'alternative_id');
    }

    /**
     * @return BelongsTo<ArasCriterion, $this>
     */
    public function criterion(): BelongsTo
    {
        return $this->belongsTo(ArasCriterion::class, 'criterion_id');
    }
}
