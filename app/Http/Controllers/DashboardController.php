<?php

namespace App\Http\Controllers;

use App\Enums\CriterionType;
use App\Models\ArasAlternative;
use App\Models\ArasCriterion;
use App\Models\ArasRun;
use App\Models\CatalogProduct;
use App\Services\Aras\ArasCalculatorService;
use App\Support\ArasPresenter;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;
use InvalidArgumentException;

class DashboardController extends Controller
{
    public function __invoke(ArasCalculatorService $calculator): Response
    {
        /** @var Collection<int, ArasAlternative> $alternatives */
        $alternatives = ArasAlternative::query()
            ->with('scores.criterion')
            ->orderBy('code')
            ->get();

        /** @var Collection<int, ArasCriterion> $criteria */
        $criteria = ArasCriterion::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $activeAlternatives = $alternatives->where('is_active', true)->values();
        $outOfStockCount = $activeAlternatives->where('stock', 0)->count();
        $lowStockCount = $activeAlternatives->filter(static fn (ArasAlternative $a): bool => $a->isLowStock())->count();
        $totalRestockCost = (int) $activeAlternatives->sum(static fn (ArasAlternative $a): int => $a->estimatedRestockCost());

        $latestRun = ArasRun::query()->latest('computed_at')->latest('id')->first();
        $computed = [];
        if ($latestRun !== null) {
            $computed = $latestRun->payload;
        } else {
            try {
                $computed = $calculator->compute();
            } catch (InvalidArgumentException) {
                $computed = [];
            }
        }

        /** @var list<array<string, mixed>> $ranking */
        $ranking = is_array($computed['ranking'] ?? null) ? $computed['ranking'] : [];
        $altById = $alternatives->keyBy('id');

        $topPriorities = array_map(static function (array $row) use ($altById): array {
            $altModel = isset($row['alternative_id']) ? $altById->get((int) $row['alternative_id']) : null;

            return [
                ...$row,
                'activeIngredient' => $altModel !== null ? ($altModel->active_ingredient ?? []) : [],
                'targetPests' => $altModel !== null ? ($altModel->target_pests ?? []) : [],
                'productInfoSource' => $altModel?->product_info_source,
                'demandScore' => $altModel !== null ? $altModel->demand_score : 3,
                'dataCompletenessScore' => $altModel !== null ? $altModel->data_completeness_score : 1,
            ];
        }, array_slice($ranking, 0, 5));

        $top5RestockCost = (int) array_sum(array_map(
            static fn (array $row): int => (int) ($row['estimated_restock_cost'] ?? 0),
            $topPriorities,
        ));

        $top10Chart = array_map(static fn (array $row): array => [
            'rank' => $row['rank'],
            'code' => $row['code'],
            'name' => $row['name'],
            'category' => $row['category'],
            'sValue' => $row['s_value'],
            'kValue' => $row['k_value'],
            'kPercent' => $row['k_percent'],
        ], array_slice($ranking, 0, 10));

        $weightSum = (float) $criteria->sum('weight');
        $benefitCount = $criteria->where('attribute_type', CriterionType::Benefit)->count();
        $costCount = $criteria->where('attribute_type', CriterionType::Cost)->count();

        $criteriaSummary = [];
        $computedCriteria = is_array($computed['criteria'] ?? null) ? $computed['criteria'] : [];
        $optimalByCode = [];
        foreach ($computedCriteria as $cItem) {
            if (isset($cItem['code'])) {
                $optimalByCode[(string) $cItem['code']] = $cItem['optimal_value'] ?? null;
            }
        }

        foreach ($criteria as $criterion) {
            $criteriaSummary[] = [
                ...ArasPresenter::criterion($criterion),
                'optimalValue' => $optimalByCode[$criterion->code] ?? null,
            ];
        }

        $recentRuns = ArasRun::query()
            ->latest('computed_at')
            ->latest('id')
            ->limit(5)
            ->get()
            ->map(static fn (ArasRun $run): array => ArasPresenter::runSummary($run))
            ->values()
            ->all();

        $categoryBreakdown = $activeAlternatives
            ->groupBy('category')
            ->map(static fn (Collection $group, string $cat): array => [
                'category' => $cat,
                'count' => $group->count(),
                'criticalCount' => $group->filter(static fn (ArasAlternative $a): bool => $a->isLowStock())->count(),
                'restockCost' => (int) $group->sum(static fn (ArasAlternative $a): int => $a->estimatedRestockCost()),
            ])
            ->values()
            ->all();

        return Inertia::render('dashboard', [
            'stats' => [
                'activeAlternativesCount' => $activeAlternatives->count(),
                'totalCatalogCount' => CatalogProduct::query()->count(),
                'outOfStockCount' => $outOfStockCount,
                'lowStockCount' => $lowStockCount,
                'criteriaCount' => $criteria->count(),
                'benefitCount' => $benefitCount,
                'costCount' => $costCount,
                'weightSum' => round($weightSum, 4),
                'totalRestockCost' => $totalRestockCost,
                'top5RestockCost' => $top5RestockCost,
                's0Value' => (float) ($computed['s0_value'] ?? 0),
                'optimalMode' => (string) ($computed['optimal_mode'] ?? 'auto'),
            ],
            'recommendation' => $computed['recommendation'] ?? null,
            'topPriorities' => $topPriorities,
            'top10Chart' => $top10Chart,
            'criteriaSummary' => $criteriaSummary,
            'categoryBreakdown' => $categoryBreakdown,
            'latestRun' => $latestRun !== null ? ArasPresenter::runSummary($latestRun) : null,
            'recentRuns' => $recentRuns,
        ]);
    }
}
