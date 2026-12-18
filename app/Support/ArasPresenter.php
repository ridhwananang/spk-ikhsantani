<?php

namespace App\Support;

use App\Models\ArasAlternative;
use App\Models\ArasCriterion;
use App\Models\ArasRun;
use App\Models\CatalogProduct;

class ArasPresenter
{
    /**
     * @return array<string, mixed>
     */
    public static function alternative(ArasAlternative $alternative): array
    {
        $scoresByCode = [];
        $scoresByCriterionId = [];

        if ($alternative->relationLoaded('scores')) {
            foreach ($alternative->scores as $score) {
                $scoresByCriterionId[$score->criterion_id] = (float) $score->value;
                if ($score->relationLoaded('criterion') && $score->criterion !== null) {
                    $scoresByCode[$score->criterion->code] = (float) $score->value;
                }
            }
        }

        return [
            'id' => $alternative->id,
            'catalogProductId' => $alternative->catalog_product_id,
            'code' => $alternative->code,
            'sku' => $alternative->sku,
            'name' => $alternative->name,
            'category' => $alternative->category,
            'unit' => $alternative->unit,
            'costPrice' => $alternative->cost_price,
            'sellingPrice' => $alternative->selling_price,
            'unitMargin' => $alternative->unitMargin(),
            'stock' => $alternative->stock,
            'minStock' => $alternative->min_stock,
            'isLowStock' => $alternative->isLowStock(),
            'stockUrgencyRatio' => $alternative->stockUrgencyRatio(),
            'estimatedRestockQty' => $alternative->estimatedRestockQty(),
            'estimatedRestockCost' => $alternative->estimatedRestockCost(),
            'demandScore' => $alternative->demand_score,
            'dataCompletenessScore' => $alternative->data_completeness_score,
            'activeIngredient' => $alternative->active_ingredient ?? [],
            'targetPests' => $alternative->target_pests ?? [],
            'productInfoSource' => $alternative->product_info_source,
            'notes' => $alternative->notes,
            'isActive' => $alternative->is_active,
            'scores' => $scoresByCode,
            'scoresByCriterionId' => $scoresByCriterionId,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function criterion(ArasCriterion $criterion): array
    {
        return [
            'id' => $criterion->id,
            'code' => $criterion->code,
            'name' => $criterion->name,
            'attributeType' => $criterion->attribute_type->value,
            'weight' => (float) $criterion->weight,
            'unit' => $criterion->unit,
            'sourceKey' => $criterion->source_key,
            'description' => $criterion->description,
            'optimalMode' => $criterion->optimal_mode->value,
            'manualOptimalValue' => $criterion->manual_optimal_value,
            'sortOrder' => $criterion->sort_order,
            'isActive' => $criterion->is_active,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function catalogProduct(CatalogProduct $product): array
    {
        return [
            'id' => $product->id,
            'sku' => $product->sku,
            'name' => $product->name,
            'category' => $product->category,
            'unit' => $product->unit,
            'costPrice' => $product->cost_price,
            'sellingPrice' => $product->selling_price,
            'stock' => $product->stock,
            'minStock' => $product->min_stock,
            'activeIngredient' => $product->active_ingredient ?? [],
            'targetPests' => $product->target_pests ?? [],
            'productInfoSource' => $product->product_info_source,
            'isCostPriceEstimated' => $product->is_cost_price_estimated,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function runSummary(ArasRun $run): array
    {
        return [
            'id' => $run->id,
            'runCode' => $run->run_code,
            'title' => $run->title,
            'optimalMode' => $run->optimal_mode,
            'alternativesCount' => $run->alternatives_count,
            'criteriaCount' => $run->criteria_count,
            's0Value' => (float) $run->s0_value,
            'topAlternativeCode' => $run->top_alternative_code,
            'topAlternativeName' => $run->top_alternative_name,
            'topUtilityK' => (float) $run->top_utility_k,
            'computedAt' => $run->computed_at->timezone('Asia/Jakarta')->format('d/m/Y H:i').' WIB',
        ];
    }
}
