<?php

use App\Http\Controllers\AlternativeController;
use App\Http\Controllers\ArasCalculationController;
use App\Http\Controllers\CriterionController;
use App\Http\Controllers\DashboardController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Contracts\LoginViewResponse;
use Symfony\Component\HttpFoundation\Response;

Route::get('/', function (Request $request): Response {
    if ($request->user() !== null) {
        return redirect()->route('dashboard');
    }

    return app(LoginViewResponse::class)->toResponse($request);
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    Route::get('alternatives', [AlternativeController::class, 'index'])->name('alternatives.index');
    Route::get('alternatives/export', [AlternativeController::class, 'export'])->name('alternatives.export');
    Route::post('alternatives', [AlternativeController::class, 'store'])->name('alternatives.store');
    Route::post('alternatives/import-catalog', [AlternativeController::class, 'importFromCatalog'])->name('alternatives.import-catalog');
    Route::post('alternatives/reset', [AlternativeController::class, 'reset'])->name('alternatives.reset');
    Route::put('alternatives/{alternative}', [AlternativeController::class, 'update'])->name('alternatives.update');
    Route::patch('alternatives/{alternative}/toggle', [AlternativeController::class, 'toggleActive'])->name('alternatives.toggle');
    Route::delete('alternatives/{alternative}', [AlternativeController::class, 'destroy'])->name('alternatives.destroy');

    Route::get('criteria', [CriterionController::class, 'index'])->name('criteria.index');
    Route::post('criteria', [CriterionController::class, 'store'])->name('criteria.store');
    Route::post('criteria/normalize-weights', [CriterionController::class, 'normalizeWeights'])->name('criteria.normalize-weights');
    Route::post('criteria/sync-scores', [CriterionController::class, 'syncScores'])->name('criteria.sync-scores');
    Route::patch('criteria/scores', [CriterionController::class, 'updateScore'])->name('criteria.scores.update');
    Route::put('criteria/{criterion}', [CriterionController::class, 'update'])->name('criteria.update');
    Route::delete('criteria/{criterion}', [CriterionController::class, 'destroy'])->name('criteria.destroy');

    Route::get('aras', [ArasCalculationController::class, 'index'])->name('aras.index');
    Route::post('aras/calculate', [ArasCalculationController::class, 'calculate'])->name('aras.calculate');
    Route::get('aras/export', [ArasCalculationController::class, 'export'])->name('aras.export');
});

require __DIR__.'/settings.php';
