<?php

namespace Database\Seeders;

use App\Enums\CriterionType;
use App\Enums\OptimalMode;
use App\Models\ArasAlternative;
use App\Models\ArasCriterion;
use App\Models\ArasRun;
use App\Models\ArasScore;
use App\Models\CatalogProduct;
use App\Models\StoreSetting;
use App\Services\Aras\ArasCalculatorService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class ArasDatasetSeeder extends Seeder
{
    public function run(): void
    {
        $this->seedStoreSetting();
        $catalogMap = $this->seedCatalogProducts();
        $criteriaMap = $this->seedCriteria();
        $this->seedAlternativesAndScores($catalogMap, $criteriaMap);

        if (ArasRun::query()->count() === 0) {
            app(ArasCalculatorService::class)->executeAndStore(
                userId: null,
                title: 'Evaluasi Awal Prioritas Kulakan IkhsanTani (25 Produk Kritis)',
            );
        }
    }

    public function resetArasToDefaults(?int $userId = null): ArasRun
    {
        return DB::transaction(function () use ($userId): ArasRun {
            ArasScore::query()->delete();
            ArasAlternative::query()->delete();
            ArasCriterion::query()->delete();

            $catalogMap = CatalogProduct::query()->pluck('id', 'sku')->all();
            if ($catalogMap === []) {
                $catalogMap = $this->seedCatalogProducts();
            }

            $criteriaMap = $this->seedCriteria();
            $this->seedAlternativesAndScores($catalogMap, $criteriaMap);

            return app(ArasCalculatorService::class)->executeAndStore(
                userId: $userId,
                title: 'Reset & Hitung Ulang Dataset Default IkhsanTani (25 Produk)',
            );
        });
    }

    private function seedStoreSetting(): void
    {
        if (StoreSetting::query()->exists()) {
            return;
        }

        StoreSetting::query()->create([
            'name' => 'IkhsanTani',
            'owner_name' => 'Bapak Usman Nasution',
            'phone' => '085860274675',
            'email' => 'Usmannasution141@gmail.com',
            'address' => 'Kp. Cihideung Sasak, Desa Simpang, Kec. Cikajang, Kab. Garut, Jawa Barat',
            'business_hours' => 'Senin - Minggu: 06.30 - 17.30 WIB (Buka Setiap Hari untuk Melayani Petani)',
        ]);
    }

    /**
     * @return array<string, int>
     */
    private function seedCatalogProducts(): array
    {
        $rows = $this->readCsv(database_path('datasets/products_ikhsantani_master.csv'));
        $skuToId = [];

        foreach ($rows as $row) {
            $sku = trim((string) ($row['sku'] ?? ''));
            if ($sku === '') {
                continue;
            }

            $unit = trim((string) ($row['unit'] ?? ''));
            $costRaw = trim((string) ($row['cost_price'] ?? ''));

            $product = CatalogProduct::query()->updateOrCreate(
                ['sku' => $sku],
                [
                    'name' => trim((string) ($row['name'] ?? '')),
                    'category' => trim((string) ($row['category'] ?? 'Lainnya')),
                    'unit' => ($unit === '' || $unit === 'Belum diisi') ? 'Kemasan Standar' : $unit,
                    'cost_price' => $costRaw !== '' ? (int) $costRaw : null,
                    'selling_price' => (int) ($row['selling_price'] ?? 0),
                    'stock' => (int) ($row['stock'] ?? 0),
                    'min_stock' => (int) ($row['min_stock'] ?? 0),
                    'active_ingredient' => $this->nullableCsvValue($row['active_ingredient'] ?? null),
                    'target_pests' => $this->nullableCsvValue($row['target_pests'] ?? null),
                    'product_info_source' => $this->nullableCsvValue($row['product_info_source'] ?? null),
                    'is_cost_price_estimated' => strtolower(trim((string) ($row['is_cost_price_estimated'] ?? 'false'))) === 'true',
                ],
            );

            $skuToId[$sku] = $product->id;
        }

        return $skuToId;
    }

    /**
     * @return array<string, ArasCriterion>
     */
    private function seedCriteria(): array
    {
        $rows = $this->readCsv(database_path('datasets/aras_criteria.csv'));
        $criteriaMap = [];

        foreach ($rows as $idx => $row) {
            $code = trim((string) $row['code']);
            $criterion = ArasCriterion::query()->updateOrCreate(
                ['code' => $code],
                [
                    'name' => trim((string) $row['name']),
                    'attribute_type' => CriterionType::from(trim((string) $row['attribute_type'])),
                    'weight' => (float) $row['weight'],
                    'unit' => $this->nullableCsvValue($row['unit'] ?? null),
                    'source_key' => $this->nullableCsvValue($row['source_key'] ?? null),
                    'description' => $this->nullableCsvValue($row['description'] ?? null),
                    'optimal_mode' => OptimalMode::Auto,
                    'manual_optimal_value' => null,
                    'sort_order' => $idx + 1,
                    'is_active' => true,
                ],
            );

            $criteriaMap[$code] = $criterion;
        }

        return $criteriaMap;
    }

    /**
     * @param  array<string, int>  $catalogMap
     * @param  array<string, ArasCriterion>  $criteriaMap
     */
    private function seedAlternativesAndScores(array $catalogMap, array $criteriaMap): void
    {
        $altRows = $this->readCsv(database_path('datasets/aras_alternatives.csv'));
        $matrixRows = $this->readCsv(database_path('datasets/aras_decision_matrix.csv'));

        $matrixByCode = [];
        foreach ($matrixRows as $mRow) {
            $matrixByCode[trim((string) $mRow['code'])] = $mRow;
        }

        foreach ($altRows as $row) {
            $code = trim((string) $row['code']);
            $sku = trim((string) $row['sku']);

            $alternative = ArasAlternative::query()->updateOrCreate(
                ['code' => $code],
                [
                    'catalog_product_id' => $catalogMap[$sku] ?? null,
                    'sku' => $sku,
                    'name' => trim((string) $row['name']),
                    'category' => trim((string) $row['category']),
                    'unit' => trim((string) $row['unit']),
                    'cost_price' => (int) $row['cost_price'],
                    'selling_price' => (int) $row['selling_price'],
                    'stock' => (int) $row['stock'],
                    'min_stock' => (int) $row['min_stock'],
                    'demand_score' => (int) $row['demand_score'],
                    'data_completeness_score' => (int) $row['data_completeness_score'],
                    'active_ingredient' => $this->nullableCsvValue($row['active_ingredient'] ?? null),
                    'target_pests' => $this->nullableCsvValue($row['target_pests'] ?? null),
                    'product_info_source' => $this->nullableCsvValue($row['product_info_source'] ?? null),
                    'is_active' => true,
                ],
            );

            $mRow = $matrixByCode[$code] ?? [];
            foreach ($criteriaMap as $criterionCode => $criterion) {
                $val = isset($mRow[$criterionCode]) && $mRow[$criterionCode] !== ''
                    ? (float) $mRow[$criterionCode]
                    : 1.0;

                ArasScore::query()->updateOrCreate(
                    [
                        'alternative_id' => $alternative->id,
                        'criterion_id' => $criterion->id,
                    ],
                    [
                        'value' => $val,
                    ],
                );
            }
        }
    }

    /**
     * @return list<array<string, string>>
     */
    private function readCsv(string $path): array
    {
        if (! is_file($path)) {
            throw new RuntimeException("Dataset file not found: {$path}");
        }

        $handle = fopen($path, 'rb');
        if ($handle === false) {
            throw new RuntimeException("Unable to read dataset file: {$path}");
        }

        try {
            $rawHeaders = fgetcsv($handle);
            if ($rawHeaders === false) {
                return [];
            }

            $headers = array_map(static function (mixed $header, int $index): string {
                $text = is_string($header) ? $header : '';
                if ($index === 0) {
                    $text = preg_replace('/^\xEF\xBB\xBF/', '', $text) ?? $text;
                }

                return trim($text);
            }, $rawHeaders, array_keys($rawHeaders));

            $rows = [];
            while (($line = fgetcsv($handle)) !== false) {
                if ($line === [null]) {
                    continue;
                }

                $assoc = [];
                foreach ($headers as $idx => $key) {
                    $assoc[$key] = isset($line[$idx]) ? (string) $line[$idx] : '';
                }
                $rows[] = $assoc;
            }

            return $rows;
        } finally {
            fclose($handle);
        }
    }

    private function nullableCsvValue(?string $raw): ?string
    {
        if ($raw === null) {
            return null;
        }

        $trimmed = trim($raw);

        return ($trimmed === '' || strtoupper($trimmed) === 'NULL') ? null : $trimmed;
    }
}
