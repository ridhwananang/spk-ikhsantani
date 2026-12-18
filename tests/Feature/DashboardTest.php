<?php

use App\Models\User;
use Database\Seeders\ArasDatasetSeeder;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('login'));
});

test('authenticated users can visit the dashboard even before seeding', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->get(route('dashboard'));
    $response->assertOk();
});

test('seeded dashboard shows 25 alternatives and 6 criteria', function () {
    $this->seed(ArasDatasetSeeder::class);
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->get(route('dashboard'));
    $response->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('dashboard')
            ->where('stats.activeAlternativesCount', 25)
            ->where('stats.criteriaCount', 6)
            ->where('recommendation.code', 'A01')
        );
});
