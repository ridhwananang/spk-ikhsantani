<?php

namespace App\Http\Requests\Aras;

use App\Enums\CriterionType;
use App\Enums\OptimalMode;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreCriterionRequest extends FormRequest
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
            'code' => ['required', 'string', 'max:16', 'unique:aras_criteria,code'],
            'name' => ['required', 'string', 'max:255'],
            'attribute_type' => ['required', Rule::enum(CriterionType::class)],
            'weight' => ['required', 'numeric', 'gt:0', 'lte:100'],
            'unit' => ['nullable', 'string', 'max:40'],
            'description' => ['nullable', 'string', 'max:1000'],
            'optimal_mode' => ['required', Rule::enum(OptimalMode::class)],
            'manual_optimal_value' => ['nullable', 'numeric', 'gt:0'],
            'default_score' => ['nullable', 'numeric', 'gt:0'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }

    protected function prepareForValidation(): void
    {
        if (is_string($this->input('code'))) {
            $this->merge(['code' => strtoupper(trim($this->input('code')))]);
        }
    }
}
