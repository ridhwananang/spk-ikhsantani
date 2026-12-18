<?php

namespace App\Http\Controllers;

use App\Http\Requests\Aras\StoreAlternativeRequest;
use App\Http\Requests\Aras\UpdateAlternativeRequest;
use App\Models\ArasAlternative;
use App\Models\ArasCriterion;
use App\Models\CatalogProduct;
use App\Services\Aras\AlternativeScoreSyncService;
use App\Support\ArasPresenter;
use App\Support\PostgresArray;
use Database\Seeders\ArasDatasetSeeder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AlternativeController extends Controller
{
    public function index(Request $request): Response
    {
        $alternatives = ArasAlternative::query()
            ->with('scores.criterion')
            ->orderBy('code')
            ->get()
            ->map(static fn (ArasAlternative $alt): array => ArasPresenter::alternative($alt))
            ->values()
            ->all();

        $existingCatalogIds = ArasAlternative::query()
            ->whereNotNull('catalog_product_id')
            ->pluck('catalog_product_id')
            ->all();

        $catalogProducts = CatalogProduct::query()
            ->orderBy('name')
            ->get()
            ->map(static fn (CatalogProduct $product): array => ArasPresenter::catalogProduct($product))
            ->values()
            ->all();

        $categories = ArasAlternative::query()
            ->distinct()
            ->orderBy('category')
            ->pluck('category')
            ->values()
            ->all();

        return Inertia::render('alternatives/index', [
            'alternatives' => $alternatives,
            'categories' => $categories,
            'catalogProducts' => $catalogProducts,
            'existingCatalogIds' => $existingCatalogIds,
            'initialLowStockOnly' => $request->boolean('low_stock'),
        ]);
    }

    public function store(StoreAlternativeRequest $request, AlternativeScoreSyncService $syncService): RedirectResponse
    {
        $validated = $request->validated();
        $validated['active_ingredient'] = PostgresArray::fromInput($validated['active_ingredient'] ?? null);
        $validated['target_pests'] = PostgresArray::fromInput($validated['target_pests'] ?? null);
        $validated['is_active'] = (bool) ($validated['is_active'] ?? true);

        DB::transaction(function () use ($validated, $syncService): void {
            $alternative = ArasAlternative::query()->create($validated);
            $syncService->syncForAlternative($alternative, overwriteExisting: true);
        });

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Alternatif {$validated['code']} ({$validated['name']}) berhasil ditambahkan.",
        ]);

        return back();
    }

    public function importFromCatalog(Request $request, AlternativeScoreSyncService $syncService): RedirectResponse
    {
        $validated = $request->validate([
            'catalog_product_id' => ['required', 'integer', 'exists:catalog_products,id'],
            'demand_score' => ['nullable', 'integer', 'min:1', 'max:5'],
        ]);

        /** @var CatalogProduct $product */
        $product = CatalogProduct::query()->findOrFail((int) $validated['catalog_product_id']);

        $alreadyAdded = ArasAlternative::query()
            ->where('catalog_product_id', $product->id)
            ->orWhere('sku', $product->sku)
            ->exists();

        if ($alreadyAdded) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => "Produk {$product->name} sudah ada dalam daftar alternatif ARAS.",
            ]);

            return back();
        }

        $nextNumber = $this->nextAlternativeSequence();
        $code = sprintf('A%02d', $nextNumber);

        $completeness = 1
            + (! empty($product->active_ingredient) ? 1 : 0)
            + (! empty($product->target_pests) ? 1 : 0)
            + ($product->product_info_source !== null && trim($product->product_info_source) !== '' ? 1 : 0);

        $costPrice = max(1000, $product->cost_price ?? (int) round($product->selling_price * 0.8));
        $sellingPrice = max($costPrice + 1000, $product->selling_price);

        DB::transaction(function () use ($product, $code, $completeness, $costPrice, $sellingPrice, $validated, $syncService): void {
            $alternative = ArasAlternative::query()->create([
                'catalog_product_id' => $product->id,
                'code' => $code,
                'sku' => $product->sku,
                'name' => $product->name,
                'category' => $product->category,
                'unit' => $product->unit,
                'cost_price' => $costPrice,
                'selling_price' => $sellingPrice,
                'stock' => $product->stock,
                'min_stock' => max(1, $product->min_stock),
                'demand_score' => (int) ($validated['demand_score'] ?? 4),
                'data_completeness_score' => $completeness,
                'active_ingredient' => $product->active_ingredient,
                'target_pests' => $product->target_pests,
                'product_info_source' => $product->product_info_source,
                'is_active' => true,
            ]);

            $syncService->syncForAlternative($alternative, overwriteExisting: true);
        });

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "{$product->name} ({$code}) berhasil diimpor dari katalog ke alternatif SPK.",
        ]);

        return back();
    }

    public function update(UpdateAlternativeRequest $request, ArasAlternative $alternative, AlternativeScoreSyncService $syncService): RedirectResponse
    {
        $validated = $request->validated();
        $validated['active_ingredient'] = PostgresArray::fromInput($validated['active_ingredient'] ?? null);
        $validated['target_pests'] = PostgresArray::fromInput($validated['target_pests'] ?? null);

        DB::transaction(function () use ($alternative, $validated, $syncService): void {
            $alternative->update($validated);
            $syncService->syncForAlternative($alternative->fresh() ?? $alternative, overwriteExisting: true);
        });

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Perubahan alternatif {$alternative->code} berhasil disimpan dan skor disinkronkan.",
        ]);

        return back();
    }

    public function toggleActive(ArasAlternative $alternative): RedirectResponse
    {
        $alternative->update([
            'is_active' => ! $alternative->is_active,
        ]);

        $stateLabel = $alternative->is_active ? 'diikutsertakan' : 'dinonaktifkan sementara';

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Alternatif {$alternative->code} ({$alternative->name}) {$stateLabel} dalam evaluasi ARAS.",
        ]);

        return back();
    }

    public function destroy(ArasAlternative $alternative): RedirectResponse
    {
        $code = $alternative->code;
        $alternative->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Alternatif {$code} berhasil dihapus.",
        ]);

        return back();
    }

    public function reset(Request $request, ArasDatasetSeeder $seeder): RedirectResponse
    {
        $seeder->resetArasToDefaults($request->user()?->id);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Dataset 25 alternatif & 6 kriteria default IkhsanTani berhasil dipulihkan dan dihitung ulang.',
        ]);

        return back();
    }

    public function export(): StreamedResponse
    {
        $filename = 'Alternatif_SPK_ARAS_IkhsanTani_'.now()->format('Y-m-d').'.csv';
        $criteria = ArasCriterion::query()->where('is_active', true)->orderBy('sort_order')->get();
        $alternatives = ArasAlternative::query()->with('scores')->orderBy('code')->get();

        return response()->streamDownload(function () use ($criteria, $alternatives): void {
            $handle = fopen('php://output', 'w');
            if ($handle === false) {
                return;
            }

            fwrite($handle, "\xEF\xBB\xBF");

            $headers = [
                'Kode',
                'SKU',
                'Nama Produk',
                'Kategori',
                'Satuan',
                'Harga Modal',
                'Harga Jual',
                'Stok',
                'Stok Min',
                'Permintaan (1-5)',
                'Kelengkapan (1-4)',
                'Status Aktif',
            ];

            foreach ($criteria as $criterion) {
                $headers[] = "{$criterion->code} - {$criterion->name}";
            }

            fputcsv($handle, $headers);

            foreach ($alternatives as $alt) {
                $scoreMap = $alt->scores->pluck('value', 'criterion_id');
                $row = [
                    $alt->code,
                    $alt->sku,
                    $alt->name,
                    $alt->category,
                    $alt->unit,
                    $alt->cost_price,
                    $alt->selling_price,
                    $alt->stock,
                    $alt->min_stock,
                    $alt->demand_score,
                    $alt->data_completeness_score,
                    $alt->is_active ? 'Aktif' : 'Nonaktif',
                ];

                foreach ($criteria as $criterion) {
                    $row[] = $scoreMap->get($criterion->id) ?? '';
                }

                fputcsv($handle, $row);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    private function nextAlternativeSequence(): int
    {
        $codes = ArasAlternative::query()->pluck('code')->all();
        $maxNum = 0;

        foreach ($codes as $code) {
            if (preg_match('/^A(\d+)$/i', (string) $code, $matches) === 1) {
                $maxNum = max($maxNum, (int) $matches[1]);
            }
        }

        return $maxNum + 1;
    }
}
