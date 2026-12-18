<?php

namespace App\Services\Aras;

use App\Models\ArasAlternative;
use App\Models\ArasCriterion;
use App\Models\ArasScore;

class AlternativeScoreSyncService
{
    /**
     * Synchronize derived criteria scores for an alternative without overwriting manual criteria.
     */
    public function syncForAlternative(ArasAlternative $alternative, bool $overwriteExisting = true): void
    {
        $criteria = ArasCriterion::query()->orderBy('sort_order')->get();

        foreach ($criteria as $criterion) {
            $derived = $this->deriveCriterionValue($alternative, $criterion);

            if (! $overwriteExisting) {
                $existing = ArasScore::query()
                    ->where('alternative_id', $alternative->id)
                    ->where('criterion_id', $criterion->id)
                    ->exists();

                if ($existing) {
                    continue;
                }
            }

            if ($derived === null && $overwriteExisting) {
                $existing = ArasScore::query()
                    ->where('alternative_id', $alternative->id)
                    ->where('criterion_id', $criterion->id)
                    ->exists();

                if ($existing) {
                    continue;
                }
            }

            ArasScore::query()->updateOrCreate(
                [
                    'alternative_id' => $alternative->id,
                    'criterion_id' => $criterion->id,
                ],
                [
                    'value' => $derived ?? 1.0,
                ],
            );
        }
    }

    /**
     * Ensure all active alternatives have a valid positive score for a newly added criterion.
     */
    public function backfillForCriterion(ArasCriterion $criterion, float $defaultValue = 1.0): void
    {
        $alternatives = ArasAlternative::query()->get();

        foreach ($alternatives as $alternative) {
            $derived = $this->deriveCriterionValue($alternative, $criterion);

            ArasScore::query()->firstOrCreate(
                [
                    'alternative_id' => $alternative->id,
                    'criterion_id' => $criterion->id,
                ],
                [
                    'value' => $derived ?? max(0.0001, $defaultValue),
                ],
            );
        }
    }

    public function deriveCriterionValue(ArasAlternative $alternative, ArasCriterion $criterion): ?float
    {
        return match ($criterion->source_key) {
            'stock_urgency' => $alternative->stockUrgencyRatio(),
            'unit_margin' => (float) $alternative->unitMargin(),
            'cost_price' => (float) max(1, $alternative->cost_price),
            'restock_cost' => (float) max(1, $alternative->estimatedRestockCost()),
            'demand_score' => (float) max(1, $alternative->demand_score),
            'data_completeness' => (float) max(1, $alternative->data_completeness_score),
            default => null,
        };
    }
}
