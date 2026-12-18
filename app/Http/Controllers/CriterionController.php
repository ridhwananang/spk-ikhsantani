<?php

namespace App\Http\Controllers;

use App\Http\Requests\Aras\StoreCriterionRequest;
use App\Http\Requests\Aras\UpdateCriterionRequest;
use App\Http\Requests\Aras\UpdateMatrixScoreRequest;
use App\Models\ArasAlternative;
use App\Models\ArasCriterion;
use App\Models\ArasScore;
use App\Services\Aras\AlternativeScoreSyncService;
use App\Services\Aras\ArasCalculatorService;
use App\Support\ArasPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use InvalidArgumentException;

class CriterionController extends Controller
{
    public function index(ArasCalculatorService $calculator): Response
    {
        $criteria = ArasCriterion::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(static fn (ArasCriterion $criterion): array => ArasPresenter::criterion($criterion))
            ->values()
            ->all();

        $alternatives = ArasAlternative::query()
            ->with('scores.criterion')
            ->where('is_active', true)
            ->orderBy('code')
            ->get()
            ->map(static fn (ArasAlternative $alt): array => ArasPresenter::alternative($alt))
            ->values()
            ->all();

        $preview = null;
        $previewError = null;
        try {
            $preview = $calculator->compute();
        } catch (InvalidArgumentException $e) {
            $previewError = $e->getMessage();
        }

        $activeWeightSum = (float) ArasCriterion::query()->where('is_active', true)->sum('weight');

        return Inertia::render('criteria/index', [
            'criteria' => $criteria,
            'alternatives' => $alternatives,
            'activeWeightSum' => round($activeWeightSum, 4),
            'optimalPreview' => $preview['decision_matrix'][0] ?? null,
            'previewCriteria' => $preview['criteria'] ?? [],
            'previewError' => $previewError,
        ]);
    }

    public function store(StoreCriterionRequest $request, AlternativeScoreSyncService $syncService): RedirectResponse
    {
        $validated = $request->validated();
        $defaultScore = (float) ($validated['default_score'] ?? 1.0);
        unset($validated['default_score']);

        $validated['source_key'] = 'manual';
        $validated['sort_order'] = (int) (ArasCriterion::query()->max('sort_order') ?? 0) + 1;
        $validated['is_active'] = (bool) ($validated['is_active'] ?? true);

        if ($validated['optimal_mode'] === 'auto') {
            $validated['manual_optimal_value'] = null;
        }

        DB::transaction(function () use ($validated, $defaultScore, $syncService): void {
            $criterion = ArasCriterion::query()->create($validated);
            $syncService->backfillForCriterion($criterion, $defaultScore);
        });

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Kriteria {$validated['code']} ({$validated['name']}) berhasil ditambahkan.",
        ]);

        return back();
    }

    public function update(UpdateCriterionRequest $request, ArasCriterion $criterion): RedirectResponse
    {
        $validated = $request->validated();

        if ($validated['optimal_mode'] === 'auto') {
            $validated['manual_optimal_value'] = null;
        }

        $criterion->update($validated);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Kriteria {$criterion->code} ({$criterion->name}) berhasil diperbarui.",
        ]);

        return back();
    }

    public function destroy(ArasCriterion $criterion): RedirectResponse
    {
        $activeCount = ArasCriterion::query()->where('is_active', true)->count();
        if ($criterion->is_active && $activeCount <= 1) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => 'Minimal harus ada 1 kriteria aktif dalam sistem SPK ARAS.',
            ]);

            return back();
        }

        $code = $criterion->code;
        $criterion->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Kriteria {$code} berhasil dihapus.",
        ]);

        return back();
    }

    public function normalizeWeights(): RedirectResponse
    {
        $activeCriteria = ArasCriterion::query()->where('is_active', true)->orderBy('sort_order')->get();
        $total = (float) $activeCriteria->sum('weight');

        if ($total <= 0.0 || $activeCriteria->isEmpty()) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => 'Bobot aktif tidak valid untuk dinormalisasi.',
            ]);

            return back();
        }

        DB::transaction(function () use ($activeCriteria, $total): void {
            $runningSum = 0.0;
            $lastIndex = $activeCriteria->count() - 1;

            foreach ($activeCriteria as $idx => $criterion) {
                if ($idx === $lastIndex) {
                    $normalized = round(max(0.0001, 1.0 - $runningSum), 4);
                } else {
                    $normalized = round($criterion->weight / $total, 4);
                    $runningSum += $normalized;
                }

                $criterion->update(['weight' => $normalized]);
            }
        });

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Seluruh bobot kriteria aktif berhasil dinormalisasi menjadi total 1,0000 (100%).',
        ]);

        return back();
    }

    public function updateScore(UpdateMatrixScoreRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        ArasScore::query()->updateOrCreate(
            [
                'alternative_id' => (int) $validated['alternative_id'],
                'criterion_id' => (int) $validated['criterion_id'],
            ],
            [
                'value' => (float) $validated['value'],
            ],
        );

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Nilai matriks keputusan berhasil diperbarui.',
        ]);

        return back();
    }

    public function syncScores(AlternativeScoreSyncService $syncService): RedirectResponse
    {
        $alternatives = ArasAlternative::query()->get();

        DB::transaction(function () use ($alternatives, $syncService): void {
            foreach ($alternatives as $alternative) {
                $syncService->syncForAlternative($alternative, overwriteExisting: true);
            }
        });

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Matriks keputusan berhasil disinkronkan ulang dengan data stok & harga produk terbaru.',
        ]);

        return back();
    }
}
