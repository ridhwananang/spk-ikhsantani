<?php

use App\Enums\CriterionType;
use App\Enums\OptimalMode;
use App\Models\ArasAlternative;
use App\Models\ArasCriterion;
use App\Models\ArasRun;
use App\Models\CatalogProduct;
use App\Models\User;
use App\Services\Aras\ArasCalculatorService;
use Database\Seeders\ArasDatasetSeeder;

test('seeded aras calculation satisfies mathematical invariants and textbook ranking', function () {
    $this->seed(ArasDatasetSeeder::class);

    $computed = app(ArasCalculatorService::class)->compute();

    expect($computed['alternatives_count'])->toBe(25);
    expect($computed['criteria_count'])->toBe(6);
    expect($computed['k0_value'])->toBe(1.0);
    expect(round($computed['s0_value'], 6))->toBe(0.102933);

    // Every normalized column must sum to 1.0000
    foreach ($computed['column_sums']['normalized'] as $sum) {
        expect(round((float) $sum, 4))->toBe(1.0);
    }

    // Verify top 3 rankings match exact independent Python verification
    $ranking = $computed['ranking'];
    expect($ranking[0]['rank'])->toBe(1);
    expect($ranking[0]['code'])->toBe('A01');
    expect($ranking[0]['name'])->toBe('Super Gros KNO Kalium Nitrate');
    expect(round($ranking[0]['s_value'], 6))->toBe(0.064722);
    expect(round($ranking[0]['k_value'], 6))->toBe(0.628774);

    expect($ranking[1]['rank'])->toBe(2);
    expect($ranking[1]['code'])->toBe('A02');
    expect($ranking[1]['name'])->toBe('CHAMPION 77 WP');
    expect(round($ranking[1]['k_value'], 6))->toBe(0.464673);

    expect($ranking[2]['rank'])->toBe(3);
    expect($ranking[2]['code'])->toBe('A18');
    expect($ranking[2]['name'])->toBe('BESVIDOR 25 WP');
    expect(round($ranking[2]['k_value'], 6))->toBe(0.436015);
});

test('manual optimal A0 overrides automatic A0 in aras calculation', function () {
    $this->seed(ArasDatasetSeeder::class);

    $c1 = ArasCriterion::query()->where('code', 'C1')->firstOrFail();
    $c1->update([
        'optimal_mode' => OptimalMode::Manual,
        'manual_optimal_value' => 10.0,
    ]);

    $computed = app(ArasCalculatorService::class)->compute();

    expect($computed['optimal_mode'])->toBe('manual');
    expect((float) $computed['decision_matrix'][0]['values']['C1'])->toBe(10.0);
});

test('authenticated user can execute full CRUD, calculate ARAS, and export CSVs', function () {
    $this->seed(ArasDatasetSeeder::class);
    $user = User::factory()->create();
    $this->actingAs($user);

    // Visit all primary pages
    $this->get(route('alternatives.index'))->assertOk();
    $this->get(route('criteria.index'))->assertOk();
    $this->get(route('aras.index'))->assertOk();

    // Create a new alternative
    $this->post(route('alternatives.store'), [
        'code' => 'A26',
        'sku' => 'FNG-TEST-01',
        'name' => 'Fungisida Uji Coba',
        'category' => 'Fungisida',
        'unit' => '500 g',
        'cost_price' => 45000,
        'selling_price' => 60000,
        'stock' => 1,
        'min_stock' => 5,
        'demand_score' => 5,
        'data_completeness_score' => 4,
    ])->assertRedirect();

    $newAlt = ArasAlternative::query()->where('code', 'A26')->firstOrFail();
    expect($newAlt->scores()->count())->toBe(6);

    // Import one product from catalog
    $catalogItem = CatalogProduct::query()
        ->whereNotIn('id', ArasAlternative::query()->whereNotNull('catalog_product_id')->pluck('catalog_product_id'))
        ->firstOrFail();

    $this->post(route('alternatives.import-catalog'), [
        'catalog_product_id' => $catalogItem->id,
        'demand_score' => 4,
    ])->assertRedirect();

    expect(ArasAlternative::query()->where('catalog_product_id', $catalogItem->id)->exists())->toBeTrue();

    // Create custom criterion and normalize weights
    $this->post(route('criteria.store'), [
        'code' => 'C7',
        'name' => 'Kecepatan Pengiriman Supplier',
        'attribute_type' => CriterionType::Cost->value,
        'weight' => 0.1,
        'unit' => 'Hari',
        'optimal_mode' => OptimalMode::Auto->value,
        'default_score' => 2,
    ])->assertRedirect();

    expect(ArasCriterion::query()->where('code', 'C7')->exists())->toBeTrue();

    $this->post(route('criteria.normalize-weights'))->assertRedirect();
    expect(round((float) ArasCriterion::query()->where('is_active', true)->sum('weight'), 4))->toBe(1.0);

    // Update a single matrix score cell
    $c7 = ArasCriterion::query()->where('code', 'C7')->firstOrFail();
    $this->patch(route('criteria.scores.update'), [
        'alternative_id' => $newAlt->id,
        'criterion_id' => $c7->id,
        'value' => 1,
    ])->assertRedirect();

    // Execute ARAS calculation and store new run
    $beforeRuns = ArasRun::query()->count();
    $response = $this->post(route('aras.calculate'), ['title' => 'Skenario Pengujian Pest']);
    $response->assertRedirect();
    expect(ArasRun::query()->count())->toBe($beforeRuns + 1);

    // Exports return CSV downloads
    $this->get(route('alternatives.export'))
        ->assertOk()
        ->assertHeader('content-type', 'text/csv; charset=UTF-8');

    $this->get(route('aras.export'))
        ->assertOk()
        ->assertHeader('content-type', 'text/csv; charset=UTF-8');
});
