<?php

namespace App\Http\Requests\Aras;

use App\Models\ArasAlternative;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAlternativeRequest extends FormRequest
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
        /** @var ArasAlternative|null $alternative */
        $alternative = $this->route('alternative');

        return [
            'code' => [
                'required',
                'string',
                'max:16',
                Rule::unique('aras_alternatives', 'code')->ignore($alternative?->id),
            ],
            'sku' => ['required', 'string', 'max:64'],
            'name' => ['required', 'string', 'max:255'],
            'category' => ['required', 'string', 'max:100'],
            'unit' => ['required', 'string', 'max:100'],
            'cost_price' => ['required', 'integer', 'min:1'],
            'selling_price' => ['required', 'integer', 'min:2', 'gt:cost_price'],
            'stock' => ['required', 'integer', 'min:0'],
            'min_stock' => ['required', 'integer', 'min:1'],
            'demand_score' => ['required', 'integer', 'min:1', 'max:5'],
            'data_completeness_score' => ['required', 'integer', 'min:1', 'max:4'],
            'active_ingredient' => ['nullable', 'string', 'max:1000'],
            'target_pests' => ['nullable', 'string', 'max:1000'],
            'product_info_source' => ['nullable', 'string', 'max:1000'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }

    protected function prepareForValidation(): void
    {
        if (is_string($this->input('code'))) {
            $this->merge(['code' => strtoupper(trim($this->input('code')))]);
        }

        if (is_string($this->input('sku'))) {
            $this->merge(['sku' => strtoupper(trim($this->input('sku')))]);
        }
    }
}
