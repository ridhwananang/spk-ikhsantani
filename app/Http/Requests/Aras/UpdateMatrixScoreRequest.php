<?php

namespace App\Http\Requests\Aras;

use Illuminate\Foundation\Http\FormRequest;

class UpdateMatrixScoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'alternative_id' => ['required', 'integer', 'exists:aras_alternatives,id'],
            'criterion_id' => ['required', 'integer', 'exists:aras_criteria,id'],
            'value' => ['required', 'numeric', 'gt:0'],
        ];
    }
}
