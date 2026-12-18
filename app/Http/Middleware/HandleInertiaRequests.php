<?php

namespace App\Http\Middleware;

use App\Models\ArasAlternative;
use App\Models\ArasCriterion;
use App\Models\StoreSetting;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * @var string
     */
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $user,
            ],
            'store' => fn (): array => $this->resolveStoreInfo(),
            'navCounts' => fn (): ?array => $user !== null
                ? [
                    'criticalAlternativesCount' => ArasAlternative::query()
                        ->where('is_active', true)
                        ->whereColumn('stock', '<=', 'min_stock')
                        ->count(),
                    'activeAlternativesCount' => ArasAlternative::query()
                        ->where('is_active', true)
                        ->count(),
                    'criteriaCount' => ArasCriterion::query()
                        ->where('is_active', true)
                        ->count(),
                ]
                : null,
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }

    /**
     * @return array{name: string, owner_name: string, phone: string, email: string|null, address: string, business_hours: string}
     */
    private function resolveStoreInfo(): array
    {
        $setting = StoreSetting::query()->first();

        if ($setting !== null) {
            return [
                'name' => $setting->name,
                'owner_name' => $setting->owner_name,
                'phone' => $setting->phone,
                'email' => $setting->email,
                'address' => $setting->address,
                'business_hours' => $setting->business_hours,
            ];
        }

        return [
            'name' => 'IkhsanTani',
            'owner_name' => 'Bapak Usman Nasution',
            'phone' => '085860274675',
            'email' => 'Usmannasution141@gmail.com',
            'address' => 'Kp. Cihideung Sasak, Desa Simpang, Kec. Cikajang, Kab. Garut, Jawa Barat',
            'business_hours' => 'Senin - Minggu: 06.30 - 17.30 WIB (Buka Setiap Hari untuk Melayani Petani)',
        ];
    }
}
