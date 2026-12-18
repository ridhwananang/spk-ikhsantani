<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $name
 * @property string $owner_name
 * @property string $phone
 * @property string|null $email
 * @property string $address
 * @property string $business_hours
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'name',
    'owner_name',
    'phone',
    'email',
    'address',
    'business_hours',
])]
class StoreSetting extends Model {}
