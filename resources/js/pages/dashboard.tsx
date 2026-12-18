import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowUpRight,
    Award,
    Calculator,
    Calendar,
    CheckCircle2,
    ChevronDown,
    Database,
    Layers,
    MapPin,
    Package,
    SlidersHorizontal,
    TrendingUp,
    Wallet,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { luxuryStyles } from '@/components/luxury-ui';
import { PwaInstallBanner } from '@/components/pwa-install-ui';
import {
    formatArrayText,
    formatCriterionValue,
    formatDecimal,
    formatRupiah,
} from '@/lib/format';
import alternatives from '@/routes/alternatives';
import aras from '@/routes/aras';
import criteria from '@/routes/criteria';
import type {
    ArasCriterion,
    ArasRankingRow,
    ArasRecommendation,
    ArasRunSummary,
} from '@/types';

type TopPriorityItem = ArasRankingRow & {
    activeIngredient: string[];
    targetPests: string[];
    productInfoSource: string | null;
    demandScore: number;
    dataCompletenessScore: number;
};

type Top10ChartItem = {
    rank: number;
    code: string;
    name: string;
    category: string;
    sValue: number;
    kValue: number;
    kPercent: number;
};

type CategoryBreakdownItem = {
    category: string;
    count: number;
    criticalCount: number;
    restockCost: number;
};

type DashboardProps = {
    stats: {
        activeAlternativesCount: number;
        totalCatalogCount: number;
        outOfStockCount: number;
        lowStockCount: number;
        criteriaCount: number;
        benefitCount: number;
        costCount: number;
        weightSum: number;
        totalRestockCost: number;
        top5RestockCost: number;
        s0Value: number;
        optimalMode: string;
    };
    recommendation: ArasRecommendation | null;
    topPriorities: TopPriorityItem[];
    top10Chart: Top10ChartItem[];
    criteriaSummary: ArasCriterion[];
    categoryBreakdown: CategoryBreakdownItem[];
    latestRun: ArasRunSummary | null;
    recentRuns: ArasRunSummary[];
};

function getIndonesianGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 11) return 'Selamat Pagi';
    if (hour < 15) return 'Selamat Siang';
    if (hour < 18) return 'Selamat Sore';

    return 'Selamat Malam';
}

function formatFullIndonesianDate(): string {
    return new Date().toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}

export default function Dashboard({
    stats,
    recommendation,
    topPriorities,
    top10Chart,
    criteriaSummary,
    categoryBreakdown,
    latestRun,
    recentRuns,
}: DashboardProps) {
    const { auth, store } = usePage().props;

    const [greeting, setGreeting] = useState<string>('Selamat Datang');
    const [todayDateLabel, setTodayDateLabel] =
        useState<string>('Operasional Harian');
    const [expandedCode, setExpandedCode] = useState<string | null>(
        topPriorities[0]?.code ?? null,
    );
    const [insightTab, setInsightTab] = useState<'criteria' | 'categories'>(
        'criteria',
    );
    const [isCalculating, setIsCalculating] = useState(false);

    useEffect(() => {
        setGreeting(getIndonesianGreeting());
        setTodayDateLabel(formatFullIndonesianDate());
    }, []);

    const isWeightValid = Math.abs(stats.weightSum - 1) <= 0.005;

    const budgetSharePct = useMemo(() => {
        if (stats.totalRestockCost <= 0) return 0;

        return Math.min(
            100,
            Math.round((stats.top5RestockCost / stats.totalRestockCost) * 100),
        );
    }, [stats.top5RestockCost, stats.totalRestockCost]);

    const handleRunAras = () => {
        setIsCalculating(true);
        router.post(
            aras.calculate.url(),
            {},
            {
                onFinish: () => setIsCalculating(false),
            },
        );
    };

    const cardSurfaceClass = luxuryStyles.card;

    return (
        <div className="space-y-6">
            <Head title="Ringkasan SPK ARAS" />

            {/* Clean Luxury Store Hero Banner */}
            <section className="relative overflow-hidden rounded-2xl border border-[#C8A96A]/25 bg-[#0B1B15] p-5 text-[#FAF7F0] shadow-[0_24px_60px_-18px_rgba(11,27,21,0.55)] sm:p-7">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden"
                >
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:48px_48px]" />
                    <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#1D5B45]/45 blur-[100px]" />
                    <div className="absolute right-[-60px] bottom-[-60px] h-80 w-80 rounded-full bg-[#C8A96A]/20 blur-[110px]" />
                    <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#C8A96A]/75 to-transparent" />
                </div>

                <div className="relative z-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                    <div className="space-y-2">
                        <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#C8A96A]/30 bg-[#C8A96A]/10 px-3 py-1 text-[10px] font-medium tracking-[0.16em] text-[#E6CE97] uppercase backdrop-blur-sm">
                            <span className="relative flex size-1.5">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                                <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
                            </span>
                            <span>{greeting}</span>
                            <span aria-hidden="true">·</span>
                            <span>SPK Metode ARAS</span>
                        </div>

                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-[#FAF7F0] sm:text-3xl">
                                {store.name} — Prioritas Kulakan
                            </h1>
                            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#B6C2BC] sm:text-sm">
                                <span>
                                    Halo,{' '}
                                    <strong className="font-semibold text-[#F5F2EB]">
                                        {auth.user?.name ?? store.owner_name}
                                    </strong>
                                </span>
                                <span
                                    aria-hidden="true"
                                    className="text-white/25"
                                >
                                    ·
                                </span>
                                <span className="inline-flex items-center gap-1">
                                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#E5C98E]" />
                                    <span>{store.address}</span>
                                </span>
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-center">
                        <button
                            type="button"
                            onClick={handleRunAras}
                            disabled={isCalculating}
                            className={`${luxuryStyles.goldBtn} px-4 py-2.5 text-xs`}
                        >
                            <Calculator className="h-4 w-4 shrink-0" />
                            <span>
                                {isCalculating
                                    ? 'Menghitung...'
                                    : 'Proses Hitung ARAS'}
                            </span>
                        </button>

                        <div className="inline-flex shrink-0 items-center gap-2.5 rounded-xl border border-[#C8A96A]/25 bg-white/[0.04] px-3.5 py-2 text-xs backdrop-blur-md">
                            <Calendar className="h-4 w-4 shrink-0 text-[#E5C98E]" />
                            <div>
                                <span className="block text-[10px] font-medium tracking-[0.12em] text-[#C8A96A] uppercase">
                                    Tanggal Evaluasi
                                </span>
                                <span className="font-semibold text-[#FAF7F0]">
                                    {todayDateLabel}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <PwaInstallBanner />

            {/* 4 Primary SPK ARAS KPI Cards */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {/* KPI 1: Rekomendasi Utama #1 */}
                <div
                    className={`${cardSurfaceClass} p-5 hover:-translate-y-0.5 hover:border-[#C8A96A]/55 dark:hover:border-[#C8A96A]/35`}
                >
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#C8A96A]/80 to-transparent"
                    />
                    <div className="mb-3 flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#626A65] dark:text-[#9BA9A2]">
                            Rekomendasi Utama (Rank #1)
                        </span>
                        <div className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-[#C8A96A]/30 bg-[#C8A96A]/12 text-[#7A6234] dark:text-[#E5C98E]">
                            <Award className="h-3.5 w-3.5" />
                        </div>
                    </div>

                    <div className="truncate text-lg font-bold tracking-tight text-[#111815] dark:text-[#FAF7F0]">
                        {recommendation
                            ? `${recommendation.code} · ${recommendation.name}`
                            : 'Belum Dihitung'}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#EFEAE0] pt-2.5 text-[11px] dark:border-white/10">
                        <span className="font-mono text-[#0F3327] dark:text-emerald-300">
                            Ki ={' '}
                            <strong>
                                {recommendation
                                    ? formatDecimal(recommendation.k_value, 4)
                                    : '-'}
                            </strong>{' '}
                            ({recommendation?.k_percent ?? 0}%)
                        </span>
                        <Link
                            href={aras.index()}
                            className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-[#7A6234] hover:underline dark:text-[#E5C98E]"
                        >
                            <span>Detail Hasil</span>
                            <ArrowUpRight className="h-3 w-3" />
                        </Link>
                    </div>
                </div>

                {/* KPI 2: Alternatif Produk Dievaluasi */}
                <div
                    className={`${cardSurfaceClass} p-5 hover:-translate-y-0.5 hover:border-[#C8A96A]/55 dark:hover:border-[#C8A96A]/35`}
                >
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-600/65 to-transparent dark:via-emerald-400/55"
                    />
                    <div className="mb-3 flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#626A65] dark:text-[#9BA9A2]">
                            Alternatif Produk Evaluasi
                        </span>
                        <div className="flex size-7 items-center justify-center rounded-lg border border-emerald-700/15 bg-emerald-700/10 text-[#0F3327] dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300">
                            <Package className="h-3.5 w-3.5" />
                        </div>
                    </div>

                    <div className="flex items-baseline gap-2">
                        <span className="font-mono text-2xl font-bold text-[#111815] tabular-nums dark:text-[#FAF7F0]">
                            {stats.activeAlternativesCount}
                        </span>
                        <span className="text-xs text-[#626A65] dark:text-[#9BA9A2]">
                            dari {stats.totalCatalogCount} katalog toko
                        </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-[#EFEAE0] pt-2.5 text-[11px] dark:border-white/10">
                        <span className="font-medium text-amber-700 dark:text-amber-300">
                            {stats.lowStockCount} Kritis (
                            {stats.outOfStockCount} Habis)
                        </span>
                        <Link
                            href={alternatives.index()}
                            className="inline-flex items-center gap-0.5 font-semibold text-[#0F3327] hover:underline dark:text-[#E5C98E]"
                        >
                            <span>Kelola Alternatif</span>
                            <ArrowUpRight className="h-3 w-3" />
                        </Link>
                    </div>
                </div>

                {/* KPI 3: Kriteria & Bobot ARAS */}
                <div
                    className={`${cardSurfaceClass} p-5 hover:-translate-y-0.5 hover:border-[#C8A96A]/55 dark:hover:border-[#C8A96A]/35`}
                >
                    <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent to-transparent ${
                            isWeightValid
                                ? 'via-emerald-500/70'
                                : 'via-amber-500/75'
                        }`}
                    />
                    <div className="mb-3 flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#626A65] dark:text-[#9BA9A2]">
                            Kriteria &amp; Bobot ARAS
                        </span>
                        <div className="flex size-7 items-center justify-center rounded-lg border border-[#C8A96A]/30 bg-[#C8A96A]/12 text-[#7A6234] dark:text-[#E5C98E]">
                            <SlidersHorizontal className="h-3.5 w-3.5" />
                        </div>
                    </div>

                    <div className="flex items-baseline justify-between gap-2">
                        <div className="flex items-baseline gap-2">
                            <span className="font-mono text-2xl font-bold text-[#111815] tabular-nums dark:text-[#FAF7F0]">
                                {stats.criteriaCount}
                            </span>
                            <span className="text-xs text-[#626A65] dark:text-[#9BA9A2]">
                                ({stats.benefitCount} Benefit ·{' '}
                                {stats.costCount} Cost)
                            </span>
                        </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-[#EFEAE0] pt-2.5 text-[11px] dark:border-white/10">
                        <span
                            className={`font-mono font-semibold ${
                                isWeightValid
                                    ? 'text-emerald-700 dark:text-emerald-300'
                                    : 'text-amber-700 dark:text-amber-300'
                            }`}
                        >
                            Total Bobot: {(stats.weightSum * 100).toFixed(1)}%
                        </span>
                        <Link
                            href={criteria.index()}
                            className="inline-flex items-center gap-0.5 font-semibold text-[#0F3327] hover:underline dark:text-[#E5C98E]"
                        >
                            <span>Matriks &amp; Bobot</span>
                            <ArrowUpRight className="h-3 w-3" />
                        </Link>
                    </div>
                </div>

                {/* KPI 4: Anggaran Top 5 Kulakan */}
                <div
                    className={`${cardSurfaceClass} p-5 hover:-translate-y-0.5 hover:border-[#C8A96A]/55 dark:hover:border-[#C8A96A]/35`}
                >
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#C8A96A]/75 to-transparent"
                    />
                    <div className="mb-3 flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#626A65] dark:text-[#9BA9A2]">
                            Estimasi Modal Top 5 Prioritas
                        </span>
                        <div className="flex size-7 items-center justify-center rounded-lg border border-emerald-700/15 bg-emerald-700/10 text-[#0F3327] dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300">
                            <Wallet className="h-3.5 w-3.5" />
                        </div>
                    </div>

                    <div className="font-mono text-2xl font-bold tracking-tight text-[#111815] tabular-nums dark:text-[#FAF7F0]">
                        {formatRupiah(stats.top5RestockCost)}
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-[#EFEAE0] pt-2.5 text-[11px] dark:border-white/10">
                        <span className="text-[#626A65] dark:text-[#9BA9A2]">
                            {budgetSharePct}% dari total{' '}
                            <strong className="font-mono text-[#111815] dark:text-[#F5F2EB]">
                                {formatRupiah(stats.totalRestockCost)}
                            </strong>
                        </span>
                    </div>
                </div>
            </section>

            {/* Main Interactive Two-Column Workspace */}
            <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left Column */}
                <div className="space-y-6 lg:col-span-7 xl:col-span-8">
                    {/* Panel 1: Top 5 Prioritas Kulakan Hasil ARAS */}
                    <div className={`${cardSurfaceClass} p-5 sm:p-6`}>
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#C8A96A]/65 to-transparent"
                        />

                        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <div>
                                <div className="mb-1 inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] text-[#7A6234] uppercase dark:text-[#E5C98E]">
                                    <Award className="h-3 w-3" />
                                    <span>Keputusan Metode ARAS</span>
                                </div>
                                <h2 className="text-base font-bold text-[#111815] sm:text-lg dark:text-[#FAF7F0]">
                                    Top 5 Prioritas Kulakan Produk
                                </h2>
                                <p className="text-xs text-[#626A65] dark:text-[#9BA9A2]">
                                    Diurutkan berdasarkan derajat utilitas{' '}
                                    <span className="font-mono font-semibold">
                                        Ki = Si / S0
                                    </span>{' '}
                                    (S0 = {formatDecimal(stats.s0Value, 4)}).
                                </p>
                            </div>

                            <Link
                                href={aras.index()}
                                className="inline-flex min-h-[34px] items-center gap-1 self-start rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#0F3327] transition-colors hover:bg-[#0F3327]/8 sm:min-h-0 sm:self-auto sm:py-1 dark:text-[#E5C98E] dark:hover:bg-white/[0.05]"
                            >
                                <span>
                                    Lihat Semua {stats.activeAlternativesCount}{' '}
                                    Peringkat
                                </span>
                                <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>

                        {topPriorities.length === 0 ? (
                            <div className="rounded-xl border border-[#E5DFD2] bg-[#FAF7F1] py-10 text-center dark:border-white/10 dark:bg-white/[0.03]">
                                <AlertTriangle className="mx-auto mb-2.5 h-8 w-8 text-amber-500" />
                                <p className="text-sm font-semibold text-[#111815] dark:text-[#FAF7F0]">
                                    Belum ada hasil perhitungan ARAS
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-2.5">
                                {topPriorities.map((item) => {
                                    const isExpanded =
                                        expandedCode === item.code;

                                    return (
                                        <div
                                            key={item.code}
                                            className={`overflow-hidden rounded-xl border transition-all ${
                                                isExpanded
                                                    ? 'border-[#C8A96A]/55 bg-[#FAF7F1] dark:border-[#C8A96A]/35 dark:bg-white/[0.05]'
                                                    : 'border-[#EDE7DA] bg-[#FCFBF8]/70 hover:border-[#C8A96A]/40 dark:border-white/[0.08] dark:bg-white/[0.02] dark:hover:border-white/20'
                                            }`}
                                        >
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setExpandedCode(
                                                        isExpanded
                                                            ? null
                                                            : item.code,
                                                    )
                                                }
                                                aria-expanded={isExpanded}
                                                className="flex w-full touch-manipulation flex-col gap-2.5 p-3.5 text-left sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                                            >
                                                <div className="flex min-w-0 flex-1 items-start gap-3">
                                                    <span
                                                        className={`flex size-8 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold ${
                                                            item.rank === 1
                                                                ? 'bg-gradient-to-b from-[#E1C382] to-[#C49F57] text-[#0C1410] shadow-xs'
                                                                : 'bg-[#0B1B15] text-[#E8D2A0] dark:bg-[#C8A96A]/20'
                                                        }`}
                                                    >
                                                        #{item.rank}
                                                    </span>
                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex flex-wrap items-center gap-1.5">
                                                            <span className="truncate text-sm font-bold text-[#111815] dark:text-[#FAF7F0]">
                                                                {item.name}
                                                            </span>
                                                            <span className="rounded bg-[#EFEAE0] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#4E5752] dark:bg-white/10 dark:text-[#B6C2BC]">
                                                                {item.code}
                                                            </span>
                                                        </div>
                                                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#626A65] dark:text-[#9BA9A2]">
                                                            <span>
                                                                {item.category}
                                                            </span>
                                                            <span aria-hidden="true">
                                                                ·
                                                            </span>
                                                            <span>
                                                                {item.unit}
                                                            </span>
                                                            <span aria-hidden="true">
                                                                ·
                                                            </span>
                                                            <span
                                                                className={`font-mono font-semibold ${
                                                                    item.stock ===
                                                                    0
                                                                        ? 'text-rose-700 dark:text-rose-300'
                                                                        : 'text-amber-700 dark:text-amber-300'
                                                                }`}
                                                            >
                                                                Stok{' '}
                                                                {item.stock}/
                                                                {item.min_stock}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex items-center justify-between gap-3 sm:shrink-0 sm:justify-end">
                                                    <div className="text-left sm:text-right">
                                                        <div className="font-mono text-sm font-bold text-[#0F3327] tabular-nums dark:text-[#E8D2A0]">
                                                            Ki ={' '}
                                                            {formatDecimal(
                                                                item.k_value,
                                                                4,
                                                            )}
                                                        </div>
                                                        <div className="text-[11px] font-medium text-[#626A65] dark:text-[#9BA9A2]">
                                                            Si ={' '}
                                                            {formatDecimal(
                                                                item.s_value,
                                                                4,
                                                            )}{' '}
                                                            ({item.k_percent}%)
                                                        </div>
                                                    </div>
                                                    <ChevronDown
                                                        className={`h-4 w-4 shrink-0 text-[#737B75] transition-transform duration-200 dark:text-[#9BA9A2] ${
                                                            isExpanded
                                                                ? 'rotate-180'
                                                                : ''
                                                        }`}
                                                    />
                                                </div>
                                            </button>

                                            {isExpanded && (
                                                <div className="space-y-2.5 border-t border-[#E5DFD2] px-3.5 py-3 text-xs dark:border-white/10">
                                                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                                                        <div className="rounded-lg border border-[#E5DFD2]/80 bg-white/80 p-2.5 dark:border-white/10 dark:bg-white/[0.03]">
                                                            <span className="block text-[10px] font-semibold tracking-wider text-[#737B75] uppercase dark:text-[#9BA9A2]">
                                                                Modal &amp;
                                                                Estimasi Belanja
                                                            </span>
                                                            <div className="mt-1 font-mono font-semibold text-[#111815] dark:text-[#FAF7F0]">
                                                                {formatRupiah(
                                                                    item.cost_price,
                                                                )}{' '}
                                                                / unit
                                                            </div>
                                                            <span className="mt-0.5 block text-[11px] text-emerald-700 dark:text-emerald-300">
                                                                Restock:{' '}
                                                                {formatRupiah(
                                                                    item.estimated_restock_cost,
                                                                )}
                                                            </span>
                                                        </div>

                                                        <div className="rounded-lg border border-[#E5DFD2]/80 bg-white/80 p-2.5 dark:border-white/10 dark:bg-white/[0.03]">
                                                            <span className="block text-[10px] font-semibold tracking-wider text-[#737B75] uppercase dark:text-[#9BA9A2]">
                                                                Bahan Aktif
                                                            </span>
                                                            <span className="mt-1 block font-medium text-[#111815] dark:text-[#F5F2EB]">
                                                                {item
                                                                    .activeIngredient
                                                                    .length > 0
                                                                    ? formatArrayText(
                                                                          item.activeIngredient,
                                                                          ' · ',
                                                                      )
                                                                    : 'Belum dilengkapi'}
                                                            </span>
                                                        </div>

                                                        <div className="rounded-lg border border-[#E5DFD2]/80 bg-white/80 p-2.5 dark:border-white/10 dark:bg-white/[0.03]">
                                                            <span className="block text-[10px] font-semibold tracking-wider text-[#737B75] uppercase dark:text-[#9BA9A2]">
                                                                Sasaran Hama /
                                                                Kegunaan
                                                            </span>
                                                            <span className="mt-1 line-clamp-2 block text-[#4E5752] dark:text-[#B6C2BC]">
                                                                {item
                                                                    .targetPests
                                                                    .length > 0
                                                                    ? formatArrayText(
                                                                          item.targetPests,
                                                                      )
                                                                    : 'Belum dilengkapi'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Panel 2: Kriteria ARAS & Komposisi Kategori */}
                    <div className={`${cardSurfaceClass} p-5 sm:p-6`}>
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#C8A96A]/65 to-transparent"
                        />

                        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <div>
                                <div className="mb-1 inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] text-[#7A6234] uppercase dark:text-[#E5C98E]">
                                    <Layers className="h-3 w-3" />
                                    <span>
                                        {insightTab === 'criteria'
                                            ? 'Parameter & Bobot ARAS'
                                            : 'Sebaran Kategori Produk'}
                                    </span>
                                </div>
                                <h2 className="text-base font-bold text-[#111815] sm:text-lg dark:text-[#FAF7F0]">
                                    {insightTab === 'criteria'
                                        ? 'Kriteria Evaluasi & Nilai Optimal A0'
                                        : 'Distribusi Alternatif per Kategori'}
                                </h2>
                            </div>

                            <div className={luxuryStyles.pillGroup}>
                                <button
                                    type="button"
                                    onClick={() => setInsightTab('criteria')}
                                    className={`rounded-lg px-3 py-1 text-[11px] transition-colors ${
                                        insightTab === 'criteria'
                                            ? luxuryStyles.pillActive
                                            : luxuryStyles.pillInactive
                                    }`}
                                >
                                    6 Kriteria &amp; A0
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setInsightTab('categories')}
                                    className={`rounded-lg px-3 py-1 text-[11px] transition-colors ${
                                        insightTab === 'categories'
                                            ? luxuryStyles.pillActive
                                            : luxuryStyles.pillInactive
                                    }`}
                                >
                                    Kategori Produk
                                </button>
                            </div>
                        </div>

                        {insightTab === 'criteria' ? (
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                                {criteriaSummary.map((c) => (
                                    <Link
                                        key={c.id}
                                        href={criteria.index()}
                                        className={`${luxuryStyles.subCard} group p-3.5 hover:border-[#C8A96A]/55 hover:bg-white dark:hover:bg-white/[0.05]`}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="rounded-md bg-[#0B1B15] px-2 py-0.5 font-mono text-[10px] font-bold text-[#E8D2A0] dark:bg-[#C8A96A]/20">
                                                {c.code}
                                            </span>
                                            <span
                                                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                                                    c.attributeType ===
                                                    'benefit'
                                                        ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                                                        : 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
                                                }`}
                                            >
                                                {c.attributeType}
                                            </span>
                                        </div>
                                        <div className="mt-2 text-xs font-bold text-[#111815] dark:text-[#FAF7F0]">
                                            {c.name}
                                        </div>
                                        <div className="mt-2 flex items-center justify-between border-t border-[#EDE7DA] pt-2 text-[11px] dark:border-white/10">
                                            <span className="font-mono font-semibold text-[#7A6234] dark:text-[#E5C98E]">
                                                Bobot:{' '}
                                                {(c.weight * 100).toFixed(0)}%
                                            </span>
                                            <span className="font-mono text-[#4E5752] dark:text-[#B6C2BC]">
                                                A0:{' '}
                                                {formatCriterionValue(
                                                    c.optimalValue,
                                                    c.unit,
                                                )}
                                            </span>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                                {categoryBreakdown.map((cat) => (
                                    <div
                                        key={cat.category}
                                        className={`${luxuryStyles.subCard} p-3.5`}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="truncate text-xs font-bold text-[#111815] dark:text-[#FAF7F0]">
                                                {cat.category}
                                            </span>
                                            <span className="font-mono text-[11px] font-semibold text-[#7A6234] dark:text-[#E5C98E]">
                                                {cat.count} item
                                            </span>
                                        </div>
                                        <div className="mt-2 text-[11px] text-[#626A65] dark:text-[#9BA9A2]">
                                            Stok Kritis:{' '}
                                            <strong className="font-mono text-amber-700 dark:text-amber-300">
                                                {cat.criticalCount}
                                            </strong>
                                        </div>
                                        <div className="mt-1 font-mono text-xs font-semibold text-[#0F3327] dark:text-emerald-300">
                                            {formatRupiah(cat.restockCost)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Column */}
                <div className="space-y-6 lg:col-span-5 xl:col-span-4">
                    {/* Panel 3: Grafik Batang Derajat Utilitas Ki (Top 10) */}
                    <div className={`${cardSurfaceClass} p-5 sm:p-6`}>
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#C8A96A]/65 to-transparent"
                        />

                        <div className="mb-4 flex items-center justify-between gap-2">
                            <div>
                                <div className="mb-1 inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] text-[#7A6234] uppercase dark:text-[#E5C98E]">
                                    <TrendingUp className="h-3 w-3" />
                                    <span>Visualisasi Utilitas (Ki)</span>
                                </div>
                                <h2 className="text-base font-bold text-[#111815] dark:text-[#FAF7F0]">
                                    Perbandingan 10 Peringkat Atas
                                </h2>
                            </div>
                            <span className="rounded-lg border border-[#E5DFD2] bg-[#FAF7F1] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#7A6234] dark:border-white/10 dark:bg-white/[0.04] dark:text-[#E5C98E]">
                                K0 = 1.0000
                            </span>
                        </div>

                        <div className="space-y-2.5">
                            {top10Chart.map((row) => (
                                <div key={row.code} className="space-y-1">
                                    <div className="flex items-center justify-between gap-2 text-xs">
                                        <span className="truncate font-medium text-[#111815] dark:text-[#F5F2EB]">
                                            <span className="mr-1.5 font-mono text-[11px] font-bold text-[#7A6234] dark:text-[#E5C98E]">
                                                #{row.rank}
                                            </span>
                                            {row.name}
                                        </span>
                                        <span className="shrink-0 font-mono text-[11px] font-bold text-[#0F3327] tabular-nums dark:text-emerald-300">
                                            {formatDecimal(row.kValue, 4)}
                                        </span>
                                    </div>
                                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFEAE0] dark:bg-white/10">
                                        <div
                                            className={`h-full rounded-full transition-all duration-500 ${
                                                row.rank === 1
                                                    ? 'bg-gradient-to-r from-[#C49F57] to-[#E5C98E]'
                                                    : 'bg-gradient-to-r from-[#164234] to-[#2E8565] dark:from-emerald-500 dark:to-[#C8A96A]'
                                            }`}
                                            style={{
                                                width: `${Math.max(6, row.kPercent)}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Panel 4: Sumber Dataset & Riwayat Perhitungan */}
                    <div className={`${cardSurfaceClass} p-5 sm:p-6`}>
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#C8A96A]/65 to-transparent"
                        />

                        <div className="mb-3 flex items-center justify-between">
                            <div>
                                <div className="mb-1 inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] text-[#7A6234] uppercase dark:text-[#E5C98E]">
                                    <Database className="h-3 w-3" />
                                    <span>Sumber Data &amp; Riwayat</span>
                                </div>
                                <h2 className="text-base font-bold text-[#111815] dark:text-[#FAF7F0]">
                                    Integritas Dataset ARAS
                                </h2>
                            </div>
                        </div>

                        <div className="space-y-2.5 text-xs">
                            <div
                                className={`${luxuryStyles.subCard} p-3 leading-relaxed text-[#4E5752] dark:text-[#B6C2BC]`}
                            >
                                <div className="flex items-center gap-1.5 font-semibold text-[#111815] dark:text-[#FAF7F0]">
                                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                                    <span>
                                        Data Nyata Toko IkhsanTani (TaniPost)
                                    </span>
                                </div>
                                <p className="mt-1">
                                    Bersumber dari katalog resmi 189 produk{' '}
                                    <code className="font-mono text-[11px]">
                                        products.csv
                                    </code>{' '}
                                    IkhsanTani Cikajang, dievaluasi pada{' '}
                                    <strong>
                                        {stats.activeAlternativesCount}{' '}
                                        alternatif
                                    </strong>{' '}
                                    dan{' '}
                                    <strong>
                                        {stats.criteriaCount} kriteria
                                    </strong>
                                    .
                                </p>
                            </div>

                            {latestRun && (
                                <div
                                    className={`${luxuryStyles.subCard} space-y-1 p-3`}
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="font-mono text-[11px] font-bold text-[#7A6234] dark:text-[#E5C98E]">
                                            {latestRun.runCode}
                                        </span>
                                        <span className="text-[11px] text-[#626A65] dark:text-[#9BA9A2]">
                                            {latestRun.computedAt}
                                        </span>
                                    </div>
                                    <p className="text-xs font-medium text-[#111815] dark:text-[#FAF7F0]">
                                        Peringkat #1:{' '}
                                        {latestRun.topAlternativeCode} ·{' '}
                                        {latestRun.topAlternativeName}
                                    </p>
                                </div>
                            )}

                            {recentRuns.length > 1 && (
                                <div className="space-y-1 pt-1">
                                    <span className="text-[10px] font-semibold tracking-wider text-[#626A65] uppercase dark:text-[#9BA9A2]">
                                        Riwayat Terakhir ({recentRuns.length})
                                    </span>
                                    {recentRuns.slice(0, 3).map((run) => (
                                        <Link
                                            key={run.id}
                                            href={aras.index({
                                                query: { run: run.id },
                                            })}
                                            className="flex items-center justify-between rounded-lg border border-transparent px-2.5 py-1.5 text-[11px] transition-colors hover:border-[#E5DFD2] hover:bg-[#FAF7F1] dark:hover:border-white/10 dark:hover:bg-white/[0.04]"
                                        >
                                            <span className="truncate font-medium text-[#111815] dark:text-[#FAF7F0]">
                                                {run.runCode} —{' '}
                                                {run.topAlternativeCode}
                                            </span>
                                            <span className="shrink-0 font-mono text-[#0F3327] dark:text-[#E5C98E]">
                                                {formatDecimal(
                                                    run.topUtilityK,
                                                    4,
                                                )}
                                            </span>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
