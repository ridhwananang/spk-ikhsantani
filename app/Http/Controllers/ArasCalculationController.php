<?php

namespace App\Http\Controllers;

use App\Models\ArasRun;
use App\Services\Aras\ArasCalculatorService;
use App\Support\ArasPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use InvalidArgumentException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ArasCalculationController extends Controller
{
    public function index(Request $request, ArasCalculatorService $calculator): Response
    {
        $requestedRunId = $request->integer('run');
        $runs = ArasRun::query()->latest('computed_at')->latest('id')->limit(15)->get();

        $selectedRun = null;
        if ($requestedRunId > 0) {
            $selectedRun = ArasRun::query()->find($requestedRunId);
        }

        $liveError = null;
        $livePayload = null;
        try {
            $livePayload = $calculator->compute();
        } catch (InvalidArgumentException $e) {
            $liveError = $e->getMessage();
        }

        $activePayload = $selectedRun !== null ? $selectedRun->payload : $livePayload;
        $isHistoricalView = $selectedRun !== null;

        return Inertia::render('aras/index', [
            'calculation' => $activePayload,
            'calculationError' => $liveError,
            'isHistoricalView' => $isHistoricalView,
            'selectedRun' => $selectedRun !== null ? ArasPresenter::runSummary($selectedRun) : null,
            'latestRun' => $runs->first() !== null ? ArasPresenter::runSummary($runs->first()) : null,
            'runHistory' => $runs->map(static fn (ArasRun $run): array => ArasPresenter::runSummary($run))->values()->all(),
        ]);
    }

    public function calculate(Request $request, ArasCalculatorService $calculator): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['nullable', 'string', 'max:160'],
        ]);

        try {
            $run = $calculator->executeAndStore(
                userId: $request->user()?->id,
                title: $validated['title'] ?? null,
            );
        } catch (InvalidArgumentException $e) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => $e->getMessage(),
            ]);

            return back();
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Proses hitung ARAS ({$run->run_code}) selesai. Rekomendasi #1: {$run->top_alternative_code} - {$run->top_alternative_name}.",
        ]);

        return to_route('aras.index', ['run' => $run->id]);
    }

    public function export(Request $request, ArasCalculatorService $calculator): StreamedResponse
    {
        $requestedRunId = $request->integer('run');
        $run = $requestedRunId > 0 ? ArasRun::query()->find($requestedRunId) : null;
        $data = $run !== null ? $run->payload : $calculator->compute();

        $filename = ($run !== null ? $run->run_code : 'Hasil_SPK_ARAS_IkhsanTani_'.now()->format('Y-m-d')).'.csv';

        return response()->streamDownload(function () use ($data): void {
            $handle = fopen('php://output', 'w');
            if ($handle === false) {
                return;
            }

            fwrite($handle, "\xEF\xBB\xBF");

            $criteria = $data['criteria'] ?? [];
            $headers = [
                'Peringkat',
                'Kode',
                'SKU',
                'Nama Produk',
                'Kategori',
                'Kemasan',
                'Stok',
                'Stok Min',
            ];

            foreach ($criteria as $criterion) {
                $headers[] = "X ({$criterion['code']})";
            }
            foreach ($criteria as $criterion) {
                $headers[] = "R ({$criterion['code']})";
            }
            foreach ($criteria as $criterion) {
                $headers[] = "V ({$criterion['code']})";
            }

            $headers[] = 'Nilai Optimalitas (Si)';
            $headers[] = 'Derajat Utilitas (Ki)';
            $headers[] = 'Persentase (%)';
            $headers[] = 'Kategori Prioritas';
            $headers[] = 'Estimasi Biaya Restock (Rp)';

            fputcsv($handle, $headers);

            $normByCode = [];
            foreach (($data['normalized_matrix'] ?? []) as $nRow) {
                $normByCode[$nRow['code']] = $nRow['values'];
            }

            $weightedByCode = [];
            foreach (($data['weighted_matrix'] ?? []) as $wRow) {
                $weightedByCode[$wRow['code']] = $wRow;
            }

            // Write A0 optimal reference row first
            $a0Raw = $data['decision_matrix'][0] ?? null;
            if ($a0Raw !== null) {
                $a0Row = [
                    '0 (Referensi)',
                    'A0',
                    'OPTIMAL',
                    'Alternatif Optimal (A0)',
                    'Referensi Ideal',
                    '-',
                    '-',
                    '-',
                ];
                foreach ($criteria as $criterion) {
                    $a0Row[] = $a0Raw['values'][$criterion['code']] ?? '';
                }
                foreach ($criteria as $criterion) {
                    $a0Row[] = $normByCode['A0'][$criterion['code']] ?? '';
                }
                foreach ($criteria as $criterion) {
                    $a0Row[] = $weightedByCode['A0']['values'][$criterion['code']] ?? '';
                }
                $a0Row[] = $data['s0_value'] ?? '';
                $a0Row[] = 1;
                $a0Row[] = '100%';
                $a0Row[] = 'Titik Ideal (A0)';
                $a0Row[] = 0;
                fputcsv($handle, $a0Row);
            }

            foreach (($data['ranking'] ?? []) as $item) {
                $code = $item['code'];
                $row = [
                    $item['rank'],
                    $code,
                    $item['sku'],
                    $item['name'],
                    $item['category'],
                    $item['unit'],
                    $item['stock'],
                    $item['min_stock'],
                ];

                foreach ($criteria as $criterion) {
                    $row[] = $item['values'][$criterion['code']] ?? '';
                }
                foreach ($criteria as $criterion) {
                    $row[] = $normByCode[$code][$criterion['code']] ?? '';
                }
                foreach ($criteria as $criterion) {
                    $row[] = $weightedByCode[$code]['values'][$criterion['code']] ?? '';
                }

                $row[] = $item['s_value'];
                $row[] = $item['k_value'];
                $row[] = $item['k_percent'].'%';
                $row[] = $item['priority_label'];
                $row[] = $item['estimated_restock_cost'];

                fputcsv($handle, $row);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}
