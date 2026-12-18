<?php

namespace App\Services\Aras;

use App\Enums\CriterionType;
use App\Enums\OptimalMode;
use App\Models\ArasAlternative;
use App\Models\ArasCriterion;
use App\Models\ArasResult;
use App\Models\ArasRun;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class ArasCalculatorService
{
    public function __construct(
        private readonly AlternativeScoreSyncService $scoreSyncService,
    ) {}

    /**
     * Compute the full step-by-step ARAS evaluation across active alternatives and criteria.
     *
     * @return array<string, mixed>
     */
    public function compute(): array
    {
        /** @var Collection<int, ArasCriterion> $criteria */
        $criteria = ArasCriterion::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        /** @var Collection<int, ArasAlternative> $alternatives */
        $alternatives = ArasAlternative::query()
            ->with('scores')
            ->where('is_active', true)
            ->orderBy('code')
            ->get();

        if ($criteria->isEmpty()) {
            throw new InvalidArgumentException('Minimal harus terdapat 1 kriteria aktif untuk perhitungan ARAS.');
        }

        if ($alternatives->isEmpty()) {
            throw new InvalidArgumentException('Minimal harus terdapat 1 alternatif aktif untuk perhitungan ARAS.');
        }

        $rawWeightSum = (float) $criteria->sum('weight');
        if ($rawWeightSum <= 0.0) {
            throw new InvalidArgumentException('Total bobot kriteria harus lebih besar dari nol.');
        }

        $hasManualOptimal = false;

        // Build raw scores map alternative_id -> [criterion_id => float value]
        $rawMatrixByAlt = [];
        foreach ($alternatives as $alternative) {
            $scoreMap = $alternative->scores->pluck('value', 'criterion_id');
            $rowValues = [];

            foreach ($criteria as $criterion) {
                $rawVal = $scoreMap->get($criterion->id);
                if ($rawVal === null) {
                    $derived = $this->scoreSyncService->deriveCriterionValue($alternative, $criterion);
                    $rawVal = $derived ?? 1.0;
                }

                $floatVal = (float) $rawVal;
                if ($floatVal <= 0.0) {
                    throw new InvalidArgumentException(
                        "Nilai kriteria {$criterion->code} pada alternatif {$alternative->code} harus lebih besar dari 0 untuk normalisasi ARAS.",
                    );
                }

                $rowValues[$criterion->id] = $floatVal;
            }

            $rawMatrixByAlt[$alternative->id] = $rowValues;
        }

        // Step 1: Resolve Optimal Alternative A0 row (x_0j) and build complete criteria metadata
        $optimalRow = [];
        $criteriaPayload = [];
        foreach ($criteria as $criterion) {
            $colValues = [];
            foreach ($alternatives as $alt) {
                $colValues[] = $rawMatrixByAlt[$alt->id][$criterion->id];
            }

            if ($colValues === []) {
                throw new InvalidArgumentException('Data nilai alternatif tidak boleh kosong.');
            }

            $isManual = $criterion->optimal_mode === OptimalMode::Manual
                && $criterion->manual_optimal_value !== null
                && $criterion->manual_optimal_value > 0.0;

            if ($isManual) {
                $hasManualOptimal = true;
            }

            $x0j = $isManual
                ? (float) $criterion->manual_optimal_value
                : ($criterion->attribute_type === CriterionType::Benefit
                    ? max($colValues)
                    : min($colValues));

            $optimalRow[$criterion->id] = $x0j;
            $normalizedWeight = $criterion->weight / $rawWeightSum;

            $criteriaPayload[] = [
                'id' => $criterion->id,
                'code' => $criterion->code,
                'name' => $criterion->name,
                'attribute_type' => $criterion->attribute_type->value,
                'raw_weight' => round($criterion->weight, 6),
                'weight' => round($normalizedWeight, 6),
                'unit' => $criterion->unit,
                'source_key' => $criterion->source_key,
                'optimal_mode' => $criterion->optimal_mode->value,
                'manual_optimal_value' => $criterion->manual_optimal_value,
                'optimal_value' => round($x0j, 4),
                'optimal_source' => $isManual ? 'manual' : 'auto',
            ];
        }

        // Construct unified matrix rows: index 0 = A0, indices 1..m = alternatives
        $matrixRows = [
            [
                'is_optimal' => true,
                'alternative_id' => null,
                'code' => 'A0',
                'sku' => 'OPTIMAL',
                'name' => 'Alternatif Optimal (A0)',
                'category' => 'Referensi Ideal',
                'unit' => '-',
                'stock' => null,
                'min_stock' => null,
                'cost_price' => null,
                'selling_price' => null,
                'estimated_restock_cost' => 0,
                'values' => $optimalRow,
            ],
        ];

        foreach ($alternatives as $alternative) {
            $matrixRows[] = [
                'is_optimal' => false,
                'alternative_id' => $alternative->id,
                'code' => $alternative->code,
                'sku' => $alternative->sku,
                'name' => $alternative->name,
                'category' => $alternative->category,
                'unit' => $alternative->unit,
                'stock' => $alternative->stock,
                'min_stock' => $alternative->min_stock,
                'cost_price' => $alternative->cost_price,
                'selling_price' => $alternative->selling_price,
                'estimated_restock_cost' => $alternative->estimatedRestockCost(),
                'values' => $rawMatrixByAlt[$alternative->id],
            ];
        }

        // Step 2: Normalization (Benefit direct sum; Cost 2-stage reciprocal 1/x_ij then sum)
        $rawColumnSums = [];
        $costInverseSums = [];
        $costInverseMatrix = [];
        $normalizedMatrix = [];
        $normalizedSums = [];

        foreach ($matrixRows as $rowIdx => $row) {
            $costInverseMatrix[$rowIdx] = [];
            $normalizedMatrix[$rowIdx] = [];
        }

        foreach ($criteria as $criterion) {
            $cid = $criterion->id;
            $rawSum = 0.0;
            foreach ($matrixRows as $row) {
                $rawSum += $row['values'][$cid];
            }
            $rawColumnSums[$cid] = round($rawSum, 6);

            if ($criterion->attribute_type === CriterionType::Benefit) {
                $costInverseSums[$cid] = null;
                $normSum = 0.0;
                foreach ($matrixRows as $rowIdx => $row) {
                    $costInverseMatrix[$rowIdx][$cid] = null;
                    $normVal = $row['values'][$cid] / $rawSum;
                    $normalizedMatrix[$rowIdx][$cid] = round($normVal, 8);
                    $normSum += $normVal;
                }
                $normalizedSums[$cid] = round($normSum, 6);
            } else {
                $invSum = 0.0;
                foreach ($matrixRows as $rowIdx => $row) {
                    $invVal = 1.0 / $row['values'][$cid];
                    $costInverseMatrix[$rowIdx][$cid] = round($invVal, 10);
                    $invSum += $invVal;
                }
                $costInverseSums[$cid] = round($invSum, 10);

                $normSum = 0.0;
                foreach ($matrixRows as $rowIdx => $row) {
                    $invVal = 1.0 / $row['values'][$cid];
                    $normVal = $invVal / $invSum;
                    $normalizedMatrix[$rowIdx][$cid] = round($normVal, 8);
                    $normSum += $normVal;
                }
                $normalizedSums[$cid] = round($normSum, 6);
            }
        }

        // Step 3: Weighted normalized matrix (v_ij = r_ij * w_j) and Step 4: Si
        $weightedMatrix = [];
        $optimalityS = [];

        foreach ($matrixRows as $rowIdx => $row) {
            $weightedMatrix[$rowIdx] = [];
            $sSum = 0.0;

            foreach ($criteria as $criterion) {
                $cid = $criterion->id;
                $rExact = $criterion->attribute_type === CriterionType::Benefit
                    ? ($row['values'][$cid] / array_sum(array_map(static fn (array $m): float => $m['values'][$cid], $matrixRows)))
                    : ((1.0 / $row['values'][$cid]) / array_sum(array_map(static fn (array $m): float => 1.0 / $m['values'][$cid], $matrixRows)));

                $vVal = $rExact * ($criterion->weight / $rawWeightSum);
                $weightedMatrix[$rowIdx][$cid] = round($vVal, 8);
                $sSum += $vVal;
            }

            $optimalityS[$rowIdx] = $sSum;
        }

        $s0 = $optimalityS[0];
        if ($s0 <= 0.0) {
            throw new InvalidArgumentException('Nilai fungsi optimalitas S0 bernilai nol sehingga Ki tidak dapat dihitung.');
        }

        // Step 5: Utility Degree Ki = Si / S0 and final ranking
        $decisionMatrixFormatted = [];
        $inverseMatrixFormatted = [];
        $normalizedMatrixFormatted = [];
        $weightedMatrixFormatted = [];
        $evaluationRows = [];

        foreach ($matrixRows as $rowIdx => $row) {
            $sVal = $optimalityS[$rowIdx];
            $kVal = $sVal / $s0;

            $decisionValues = [];
            $inverseValues = [];
            $normValues = [];
            $weightedValues = [];

            foreach ($criteria as $criterion) {
                $cid = $criterion->id;
                $code = $criterion->code;
                $decisionValues[$code] = round($row['values'][$cid], 4);
                $inverseValues[$code] = $costInverseMatrix[$rowIdx][$cid];
                $normValues[$code] = $normalizedMatrix[$rowIdx][$cid];
                $weightedValues[$code] = $weightedMatrix[$rowIdx][$cid];
            }

            $baseMeta = [
                'is_optimal' => $row['is_optimal'],
                'alternative_id' => $row['alternative_id'],
                'code' => $row['code'],
                'sku' => $row['sku'],
                'name' => $row['name'],
                'category' => $row['category'],
                'unit' => $row['unit'],
            ];

            $decisionMatrixFormatted[] = [...$baseMeta, 'values' => $decisionValues];
            $inverseMatrixFormatted[] = [...$baseMeta, 'values' => $inverseValues];
            $normalizedMatrixFormatted[] = [...$baseMeta, 'values' => $normValues];
            $weightedMatrixFormatted[] = [
                ...$baseMeta,
                'values' => $weightedValues,
                's_value' => round($sVal, 6),
                'k_value' => round($kVal, 6),
            ];

            if (! $row['is_optimal']) {
                $evaluationRows[] = [
                    'alternative_id' => $row['alternative_id'],
                    'code' => $row['code'],
                    'sku' => $row['sku'],
                    'name' => $row['name'],
                    'category' => $row['category'],
                    'unit' => $row['unit'],
                    'stock' => $row['stock'],
                    'min_stock' => $row['min_stock'],
                    'cost_price' => $row['cost_price'],
                    'selling_price' => $row['selling_price'],
                    'estimated_restock_cost' => $row['estimated_restock_cost'],
                    'values' => $decisionValues,
                    's_value' => round($sVal, 6),
                    'k_value' => round($kVal, 6),
                    'k_percent' => round($kVal * 100, 2),
                ];
            }
        }

        usort($evaluationRows, static function (array $a, array $b): int {
            $kCmp = $b['k_value'] <=> $a['k_value'];
            if ($kCmp !== 0) {
                return $kCmp;
            }

            $sCmp = $b['s_value'] <=> $a['s_value'];
            if ($sCmp !== 0) {
                return $sCmp;
            }

            return strcmp((string) $a['code'], (string) $b['code']);
        });

        $totalAlternatives = count($evaluationRows);
        foreach ($evaluationRows as $idx => &$item) {
            $rank = $idx + 1;
            $item['rank'] = $rank;
            $item['priority_label'] = $this->classifyPriority($rank, $totalAlternatives, (float) $item['k_value']);
        }
        unset($item);

        $topItem = $evaluationRows[0];
        $recommendationReason = $this->buildRecommendationReason($topItem, $criteriaPayload);

        return [
            'optimal_mode' => $hasManualOptimal ? OptimalMode::Manual->value : OptimalMode::Auto->value,
            'raw_weight_sum' => round($rawWeightSum, 4),
            'alternatives_count' => $totalAlternatives,
            'criteria_count' => $criteria->count(),
            's0_value' => round($s0, 6),
            'k0_value' => 1.0,
            'criteria' => $criteriaPayload,
            'column_sums' => [
                'raw' => $this->mapByCode($criteria, $rawColumnSums),
                'cost_inverse' => $this->mapByCode($criteria, $costInverseSums),
                'normalized' => $this->mapByCode($criteria, $normalizedSums),
            ],
            'decision_matrix' => $decisionMatrixFormatted,
            'cost_inverse_matrix' => $inverseMatrixFormatted,
            'normalized_matrix' => $normalizedMatrixFormatted,
            'weighted_matrix' => $weightedMatrixFormatted,
            'ranking' => $evaluationRows,
            'recommendation' => [
                ...$topItem,
                'reason' => $recommendationReason,
            ],
        ];
    }

    /**
     * Execute ARAS calculation and persist the run snapshot + ranked results in the database.
     */
    public function executeAndStore(?int $userId = null, ?string $title = null): ArasRun
    {
        $computed = $this->compute();
        $now = now();

        return DB::transaction(function () use ($computed, $userId, $title, $now): ArasRun {
            $dailySequence = ArasRun::query()
                ->whereDate('computed_at', $now->toDateString())
                ->count() + 1;

            $runCode = sprintf('ARAS-%s-%03d', $now->format('Ymd'), $dailySequence);
            $top = $computed['recommendation'];

            $run = ArasRun::query()->create([
                'run_code' => $runCode,
                'title' => $title ?? 'Evaluasi Prioritas Kulakan IkhsanTani ('.$now->format('d/m/Y H:i').')',
                'user_id' => $userId,
                'optimal_mode' => $computed['optimal_mode'],
                'alternatives_count' => $computed['alternatives_count'],
                'criteria_count' => $computed['criteria_count'],
                's0_value' => $computed['s0_value'],
                'top_alternative_code' => $top['code'],
                'top_alternative_name' => $top['name'],
                'top_utility_k' => $top['k_value'],
                'payload' => $computed,
                'computed_at' => $now,
            ]);

            foreach ($computed['ranking'] as $row) {
                ArasResult::query()->create([
                    'aras_run_id' => $run->id,
                    'alternative_id' => $row['alternative_id'],
                    'rank' => $row['rank'],
                    'alternative_code' => $row['code'],
                    'alternative_name' => $row['name'],
                    'category' => $row['category'],
                    'optimality_s' => $row['s_value'],
                    'utility_k' => $row['k_value'],
                    'priority_label' => $row['priority_label'],
                    'estimated_restock_cost' => (int) $row['estimated_restock_cost'],
                ]);
            }

            return $run->load('results');
        });
    }

    private function classifyPriority(int $rank, int $total, float $utilityK): string
    {
        if ($rank <= max(3, (int) ceil($total * 0.2)) || $utilityK >= 0.45) {
            return 'Sangat Prioritas';
        }

        if ($rank <= (int) ceil($total * 0.5)) {
            return 'Prioritas Tinggi';
        }

        if ($rank <= (int) ceil($total * 0.8)) {
            return 'Prioritas Sedang';
        }

        return 'Terjadwal';
    }

    /**
     * @param  array<string, mixed>  $topItem
     * @param  array<int, array<string, mixed>>  $criteriaPayload
     */
    private function buildRecommendationReason(array $topItem, array $criteriaPayload): string
    {
        $parts = [];
        $stock = $topItem['stock'];
        $minStock = $topItem['min_stock'];

        if (is_int($stock) && is_int($minStock)) {
            if ($stock === 0) {
                $parts[] = "stok fisik saat ini habis total (0 dari batas minimum {$minStock} unit)";
            } elseif ($stock <= $minStock) {
                $parts[] = "stok kritis ({$stock} dari batas minimum {$minStock} unit)";
            }
        }

        $topCriteriaNames = array_slice(
            array_map(static fn (array $c): string => "{$c['code']} ({$c['name']})", $criteriaPayload),
            0,
            2,
        );

        $parts[] = 'memperoleh nilai fungsi optimalitas tertinggi S1 = '.number_format((float) $topItem['s_value'], 4).' dan derajat utilitas K1 = '.number_format((float) $topItem['k_value'] * 100, 2).'% terhadap alternatif ideal A0 pada kombinasi '.implode(' serta ', $topCriteriaNames);

        return ucfirst(implode(', sehingga ', $parts)).'.';
    }

    /**
     * @param  Collection<int, ArasCriterion>  $criteria
     * @param  array<int, float|null>  $mapById
     * @return array<string, float|null>
     */
    private function mapByCode(Collection $criteria, array $mapById): array
    {
        $mapped = [];
        foreach ($criteria as $criterion) {
            $mapped[$criterion->code] = $mapById[$criterion->id] ?? null;
        }

        return $mapped;
    }
}
