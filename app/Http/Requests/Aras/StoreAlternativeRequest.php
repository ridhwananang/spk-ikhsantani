<?php

namespace App\Http\Requests\Aras;

use App\Models\ArasAlternative;
use Illuminate\Foundation\Http\FormRequest;

class StoreAlternativeRequest extends FormRequest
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
            'catalog_product_id' => ['nullable', 'integer', 'exists:catalog_products,id'],
            'code' => ['required', 'string', 'max:16', 'unique:aras_alternatives,code'],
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
        $rawCode = $this->input('code');
        if (is_string($rawCode) && trim($rawCode) !== '') {
            $this->merge(['code' => strtoupper(trim($rawCode))]);
        } else {
            $nextNumber = ArasAlternative::query()->count() + 1;
            $this->merge(['code' => sprintf('A%02d', $nextNumber)]);
        }

        $rawSku = $this->input('sku');
        if (is_string($rawSku)) {
            $this->merge(['sku' => strtoupper(trim($rawSku))]);
        }
    }
}
