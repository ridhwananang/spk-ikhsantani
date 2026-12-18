<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $run_code
 * @property string $title
 * @property int|null $user_id
 * @property string $optimal_mode
 * @property int $alternatives_count
 * @property int $criteria_count
 * @property float $s0_value
 * @property string $top_alternative_code
 * @property string $top_alternative_name
 * @property float $top_utility_k
 * @property array<string, mixed> $payload
 * @property Carbon $computed_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'run_code',
    'title',
    'user_id',
    'optimal_mode',
    'alternatives_count',
    'criteria_count',
    's0_value',
    'top_alternative_code',
    'top_alternative_name',
    'top_utility_k',
    'payload',
    'computed_at',
])]
class ArasRun extends Model
{
    protected $table = 'aras_runs';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'user_id' => 'integer',
            'alternatives_count' => 'integer',
            'criteria_count' => 'integer',
            's0_value' => 'float',
            'top_utility_k' => 'float',
            'payload' => 'array',
            'computed_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return HasMany<ArasResult, $this>
     */
    public function results(): HasMany
    {
        return $this->hasMany(ArasResult::class, 'aras_run_id')->orderBy('rank');
    }
}
