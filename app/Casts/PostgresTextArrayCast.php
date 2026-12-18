<?php

namespace App\Casts;

use App\Support\PostgresArray;
use Illuminate\Contracts\Database\Eloquent\CastsAttributes;
use Illuminate\Database\Eloquent\Model;

/**
 * @implements CastsAttributes<list<string>|null, list<string>|string|null>
 */
class PostgresTextArrayCast implements CastsAttributes
{
    /**
     * @param  array<string, mixed>  $attributes
     * @return list<string>|null
     */
    public function get(Model $model, string $key, mixed $value, array $attributes): ?array
    {
        return PostgresArray::parse($value);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function set(Model $model, string $key, mixed $value, array $attributes): ?string
    {
        $normalized = PostgresArray::fromInput($value);

        return $normalized === null ? null : PostgresArray::toLiteral($normalized);
    }
}
