import { Head, Link, router } from '@inertiajs/react';
import {
    AlertTriangle,
    Calculator,
    CheckCircle2,
    Crown,
    Download,
    History,
    Printer,
    Search,
    Sparkles,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
    GoldHairline,
    LuxuryPageHeader,
    ModalPortal,
    luxuryStyles,
} from '@/components/luxury-ui';
import {
    formatCriterionValue,
    formatDecimal,
    formatRupiah,
} from '@/lib/format';
import arasRoutes from '@/routes/aras';
import criteriaRoutes from '@/routes/criteria';
import type { ArasCalculationPayload, ArasRunSummary } from '@/types';

type ArasIndexProps = {
    calculation: ArasCalculationPayload | null;
    calculationError: string | null;
    isHistoricalView: boolean;
    selectedRun: ArasRunSummary | null;
    latestRun: ArasRunSummary | null;
    runHistory: ArasRunSummary[];
};

type StageTab = 'ranking' | 'decision' | 'normalized' | 'weighted';

export default function ArasIndex({
    calculation,
    calculationError,
    isHistoricalView,
    selectedRun,
    latestRun,
    runHistory,
}: ArasIndexProps) {
    const [activeTab, setActiveTab] = useState<StageTab>('ranking');
    const [searchRank, setSearchRank] = useState('');
    const [isCalculating, setIsCalculating] = useState(false);
    const [isPrintOpen, setIsPrintOpen] = useState(false);

    const handleCalculate = () => {
        setIsCalculating(true);
        router.post(
            arasRoutes.calculate.url(),
            {},
            {
                onFinish: () => setIsCalculating(false),
            },
        );
    };

    const filteredRanking = useMemo(() => {
        if (!calculation) return [];
        const kw = searchRank.trim().toLowerCase();
        if (kw === '') return calculation.ranking;

        return calculation.ranking.filter(
            (r) =>
                r.code.toLowerCase().includes(kw) ||
                r.name.toLowerCase().includes(kw) ||
                r.category.toLowerCase().includes(kw) ||
                r.priority_label.toLowerCase().includes(kw),
        );
    }, [calculation, searchRank]);

    const exportUrl = selectedRun
        ? arasRoutes.export.url({ query: { run: selectedRun.id } })
        : arasRoutes.export.url();

    const recommendation = calculation?.recommendation ?? null;
    const topThree = calculation?.ranking.slice(0, 3) ?? [];

    return (
        <div>
            <Head title="Proses & Hasil ARAS" />

            <div className={isPrintOpen ? 'no-print space-y-6' : 'space-y-6'}>
                <LuxuryPageHeader
                    eyebrow="Additive Ratio Assessment (Zavadskas & Turskis)"
                    title="Proses Perhitungan & Perangkingan SPK ARAS"
                    description="Audit menyeluruh setiap tahapan matematis ARAS mulai dari Matriks Keputusan X + A0, Normalisasi Benefit & Cost 2-tahap, Pembobotan V, Fungsi Optimalitas Si, hingga Derajat Utilitas Ki."
                    actions={
                        <>
                            <button
                                type="button"
                                onClick={() => setIsPrintOpen(true)}
                                className={`${luxuryStyles.heroGhostBtn} px-3.5 py-2 text-xs`}
                            >
                                <Printer className="h-3.5 w-3.5 text-[#E5C98E]" />
                                <span>Cetak Laporan</span>
                            </button>
                            <a
                                href={exportUrl}
                                className={`${luxuryStyles.heroGhostBtn} px-3.5 py-2 text-xs`}
                            >
                                <Download className="h-3.5 w-3.5 text-[#E5C98E]" />
                                <span>Ekspor CSV Lengkap</span>
                            </a>
                            <button
                                type="button"
                                onClick={handleCalculate}
                                disabled={isCalculating}
                                className={`${luxuryStyles.goldBtn} px-4 py-2 text-xs`}
                            >
                                <Calculator className="h-3.5 w-3.5" />
                                <span>
                                    {isCalculating
                                        ? 'Memproses ARAS...'
                                        : 'Proses Hitung ARAS'}
                                </span>
                            </button>
                        </>
                    }
                >
                    {runHistory.length > 0 && (
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 text-[#C8A96A]">
                                    <History className="h-3.5 w-3.5" />
                                    <span>Riwayat Eksekusi:</span>
                                </span>
                                <Link
                                    href={arasRoutes.index()}
                                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                                        !isHistoricalView
                                            ? 'bg-[#E5C98E] text-[#0B1B15]'
                                            : 'bg-white/[0.08] text-[#FAF7F0] hover:bg-white/[0.15]'
                                    }`}
                                >
                                    Perhitungan Live Terbaru
                                </Link>
                                {runHistory.slice(0, 4).map((run) => (
                                    <Link
                                        key={run.id}
                                        href={arasRoutes.index({
                                            query: { run: run.id },
                                        })}
                                        className={`rounded-lg px-2.5 py-1 font-mono text-[11px] transition-colors ${
                                            selectedRun?.id === run.id
                                                ? 'bg-[#E5C98E] font-bold text-[#0B1B15]'
                                                : 'bg-white/[0.08] text-[#DFDBD0] hover:bg-white/[0.15]'
                                        }`}
                                    >
                                        {run.runCode}
                                    </Link>
                                ))}
                            </div>

                            {latestRun && (
                                <span className="text-[11px] text-[#B6C2BC]">
                                    Snapshot terakhir: {latestRun.computedAt}
                                </span>
                            )}
                        </div>
                    )}
                </LuxuryPageHeader>

                {calculationError && (
                    <div className="flex items-center gap-3 rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4 text-xs text-rose-800 dark:text-rose-200">
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                        <span>{calculationError}</span>
                    </div>
                )}

                {calculation && recommendation && (
                    <>
                        {/* Winner Recommendation Spotlight */}
                        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                            <div
                                className={`${luxuryStyles.card} relative overflow-hidden p-5 sm:p-6 lg:col-span-7`}
                            >
                                <GoldHairline />
                                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                                    <div className="space-y-2">
                                        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#C8A96A]/45 bg-[#C8A96A]/15 px-3 py-1 text-[10px] font-bold tracking-[0.16em] text-[#7A6234] uppercase dark:text-[#E5C98E]">
                                            <Crown className="h-3.5 w-3.5" />
                                            <span>
                                                Alternatif Paling
                                                Direkomendasikan (#1)
                                            </span>
                                        </div>

                                        <h2 className="text-xl font-bold text-[#111815] sm:text-2xl dark:text-[#FAF7F0]">
                                            {recommendation.code} —{' '}
                                            {recommendation.name}
                                        </h2>
                                        <p className="text-xs font-medium text-[#626A65] dark:text-[#9BA9A2]">
                                            SKU: {recommendation.sku} ·{' '}
                                            {recommendation.category} · Kemasan:{' '}
                                            {recommendation.unit}
                                        </p>
                                    </div>

                                    <div className="shrink-0 rounded-2xl border border-[#C8A96A]/40 bg-[#0B1B15] px-4 py-3 text-center text-[#FAF7F0]">
                                        <span className="block text-[10px] tracking-[0.16em] text-[#C8A96A] uppercase">
                                            Derajat Utilitas (K1)
                                        </span>
                                        <span className="font-mono text-2xl font-bold text-[#E8D2A0]">
                                            {formatDecimal(
                                                recommendation.k_value,
                                                4,
                                            )}
                                        </span>
                                        <span className="block font-mono text-[11px] text-emerald-300">
                                            {recommendation.k_percent}% dari A0
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-4 rounded-xl border border-emerald-600/20 bg-emerald-500/8 p-3.5 text-xs leading-relaxed text-[#1E3129] dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-[#DFDBD0]">
                                    <div className="mb-1 flex items-center gap-1.5 font-bold text-[#0F3327] dark:text-emerald-300">
                                        <CheckCircle2 className="h-4 w-4" />
                                        <span>
                                            Alasan Rekomendasi Keputusan:
                                        </span>
                                    </div>
                                    <p>{recommendation.reason}</p>
                                </div>

                                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                                    <div
                                        className={`${luxuryStyles.subCard} p-3`}
                                    >
                                        <span className="block text-[10px] text-[#626A65] dark:text-[#9BA9A2]">
                                            Fungsi Optimalitas S1
                                        </span>
                                        <span className="font-mono text-sm font-bold text-[#111815] dark:text-[#FAF7F0]">
                                            {formatDecimal(
                                                recommendation.s_value,
                                                6,
                                            )}
                                        </span>
                                    </div>
                                    <div
                                        className={`${luxuryStyles.subCard} p-3`}
                                    >
                                        <span className="block text-[10px] text-[#626A65] dark:text-[#9BA9A2]">
                                            Optimal Ideal S0
                                        </span>
                                        <span className="font-mono text-sm font-bold text-[#7A6234] dark:text-[#E5C98E]">
                                            {formatDecimal(
                                                calculation.s0_value,
                                                6,
                                            )}
                                        </span>
                                    </div>
                                    <div
                                        className={`${luxuryStyles.subCard} p-3`}
                                    >
                                        <span className="block text-[10px] text-[#626A65] dark:text-[#9BA9A2]">
                                            Stok Saat Ini / Min
                                        </span>
                                        <span className="font-mono text-sm font-bold text-rose-700 dark:text-rose-300">
                                            {recommendation.stock} /{' '}
                                            {recommendation.min_stock}
                                        </span>
                                    </div>
                                    <div
                                        className={`${luxuryStyles.subCard} p-3`}
                                    >
                                        <span className="block text-[10px] text-[#626A65] dark:text-[#9BA9A2]">
                                            Est. Biaya Kulakan
                                        </span>
                                        <span className="font-mono text-sm font-bold text-[#0F3327] dark:text-emerald-300">
                                            {formatRupiah(
                                                recommendation.estimated_restock_cost,
                                            )}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Top 3 Podium & Formula Summary */}
                            <div
                                className={`${luxuryStyles.card} flex flex-col justify-between p-5 sm:p-6 lg:col-span-5`}
                            >
                                <GoldHairline />
                                <div>
                                    <div className="mb-3 flex items-center justify-between">
                                        <div>
                                            <span className="text-[10px] font-semibold tracking-[0.16em] text-[#7A6234] uppercase dark:text-[#E5C98E]">
                                                Tiga Besar Prioritas
                                            </span>
                                            <h3 className="text-base font-bold">
                                                Podium Keputusan ARAS
                                            </h3>
                                        </div>
                                        <Link
                                            href={criteriaRoutes.index()}
                                            className="text-xs font-semibold text-[#0F3327] hover:underline dark:text-[#E5C98E]"
                                        >
                                            Ubah Bobot &rarr;
                                        </Link>
                                    </div>

                                    <div className="space-y-2.5">
                                        {topThree.map((item) => (
                                            <div
                                                key={item.code}
                                                className={`${luxuryStyles.subCard} flex items-center justify-between gap-3 p-3`}
                                            >
                                                <div className="flex min-w-0 items-center gap-2.5">
                                                    <span
                                                        className={`flex size-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                                                            item.rank === 1
                                                                ? 'bg-[#C8A96A] text-[#0B1B15]'
                                                                : 'bg-[#0B1B15] text-[#E8D2A0]'
                                                        }`}
                                                    >
                                                        #{item.rank}
                                                    </span>
                                                    <div className="min-w-0">
                                                        <div className="truncate text-xs font-bold text-[#111815] dark:text-[#FAF7F0]">
                                                            {item.code} ·{' '}
                                                            {item.name}
                                                        </div>
                                                        <div className="text-[11px] text-[#626A65] dark:text-[#9BA9A2]">
                                                            {item.category} ·{' '}
                                                            {formatRupiah(
                                                                item.estimated_restock_cost,
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="shrink-0 text-right font-mono">
                                                    <div className="text-xs font-bold text-[#0F3327] dark:text-[#E8D2A0]">
                                                        {formatDecimal(
                                                            item.k_value,
                                                            4,
                                                        )}
                                                    </div>
                                                    <div className="text-[10px] text-[#626A65] dark:text-[#9BA9A2]">
                                                        {item.k_percent}%
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="mt-4 rounded-xl border border-[#EDE7DA] bg-[#FAF7F1] p-3 text-[11px] text-[#4E5752] dark:border-white/10 dark:bg-white/[0.03] dark:text-[#B6C2BC]">
                                    <strong>Ringkasan Model:</strong>{' '}
                                    {calculation.alternatives_count} alternatif
                                    · {calculation.criteria_count} kriteria ·
                                    Mode{' '}
                                    <code className="font-mono font-bold">
                                        A0 ({calculation.optimal_mode})
                                    </code>{' '}
                                    ·{' '}
                                    <code className="font-mono font-bold">
                                        S0 ={' '}
                                        {formatDecimal(calculation.s0_value, 4)}
                                    </code>
                                </div>
                            </div>
                        </section>

                        {/* Step-by-Step ARAS Stage Tabs */}
                        <section
                            className={`${luxuryStyles.card} overflow-hidden`}
                        >
                            <GoldHairline />

                            <div className="flex flex-col justify-between gap-3 border-b border-[#EFEAE0] p-4 sm:flex-row sm:items-center sm:px-6 dark:border-white/10">
                                <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
                                    {(
                                        [
                                            {
                                                key: 'ranking',
                                                label: 'Hasil Perangkingan (Si & Ki)',
                                            },
                                            {
                                                key: 'decision',
                                                label: 'Tahap 1: Matriks Keputusan (X + A0)',
                                            },
                                            {
                                                key: 'normalized',
                                                label: 'Tahap 2: Normalisasi (X* & R)',
                                            },
                                            {
                                                key: 'weighted',
                                                label: 'Tahap 3: Terbobot (V = R × W)',
                                            },
                                        ] as const
                                    ).map((tab) => (
                                        <button
                                            key={tab.key}
                                            type="button"
                                            onClick={() =>
                                                setActiveTab(tab.key)
                                            }
                                            className={`rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                                                activeTab === tab.key
                                                    ? 'bg-[#0B1B15] text-[#FAF7F0] dark:bg-[#C8A96A]/25 dark:text-[#E8D2A0]'
                                                    : 'border border-[#E5DFD2] bg-[#FAF7F1] text-[#4E5752] hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:text-[#9BA9A2]'
                                            }`}
                                        >
                                            {tab.label}
                                        </button>
                                    ))}
                                </div>

                                {activeTab === 'ranking' && (
                                    <div className="relative w-full sm:w-64">
                                        <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#737B75]" />
                                        <input
                                            type="text"
                                            value={searchRank}
                                            onChange={(e) =>
                                                setSearchRank(e.target.value)
                                            }
                                            placeholder="Filter peringkat..."
                                            className={`${luxuryStyles.input} py-1.5 pr-3 pl-8 text-xs`}
                                        />
                                    </div>
                                )}
                            </div>

                            {/* Tab 1: Final Ranking */}
                            {activeTab === 'ranking' && (
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[900px] border-collapse text-left text-xs">
                                        <thead>
                                            <tr
                                                className={
                                                    luxuryStyles.tableHeaderRow
                                                }
                                            >
                                                <th className="px-4 py-3 text-center">
                                                    Rank
                                                </th>
                                                <th className="px-4 py-3">
                                                    Kode
                                                </th>
                                                <th className="px-4 py-3">
                                                    Produk &amp; Kemasan
                                                </th>
                                                <th className="px-4 py-3">
                                                    Kategori
                                                </th>
                                                <th className="px-4 py-3 text-center">
                                                    Stok / Min
                                                </th>
                                                <th className="px-4 py-3 text-right">
                                                    Nilai Si
                                                </th>
                                                <th className="px-4 py-3 text-right">
                                                    Utilitas Ki
                                                </th>
                                                <th className="px-4 py-3">
                                                    Progres vs A0
                                                </th>
                                                <th className="px-4 py-3">
                                                    Prioritas
                                                </th>
                                                <th className="px-4 py-3 text-right">
                                                    Est. Restock
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#EFEAE0] dark:divide-white/10">
                                            {/* Row 0: A0 reference */}
                                            <tr className="bg-[#0B1B15]/5 font-semibold dark:bg-[#C8A96A]/10">
                                                <td className="px-4 py-2.5 text-center font-mono text-[11px] text-[#7A6234] dark:text-[#E5C98E]">
                                                    Ref
                                                </td>
                                                <td className="px-4 py-2.5">
                                                    <span className="inline-flex items-center gap-1 rounded-md bg-gradient-to-b from-[#E1C382] to-[#C49F57] px-2 py-0.5 font-mono text-[11px] font-bold text-[#0C1410]">
                                                        <Sparkles className="h-3 w-3" />
                                                        A0
                                                    </span>
                                                </td>
                                                <td className="px-4 py-2.5 font-bold text-[#0F3327] dark:text-[#E8D2A0]">
                                                    Alternatif Optimal Ideal
                                                    (A0)
                                                </td>
                                                <td className="px-4 py-2.5 text-[#626A65] dark:text-[#9BA9A2]">
                                                    Titik Acuan
                                                </td>
                                                <td className="px-4 py-2.5 text-center">
                                                    -
                                                </td>
                                                <td className="px-4 py-2.5 text-right font-mono font-bold">
                                                    {formatDecimal(
                                                        calculation.s0_value,
                                                        6,
                                                    )}
                                                </td>
                                                <td className="px-4 py-2.5 text-right font-mono font-bold text-[#0F3327] dark:text-[#E8D2A0]">
                                                    1.000000
                                                </td>
                                                <td className="px-4 py-2.5">
                                                    <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[#EFEAE0] dark:bg-white/10">
                                                        <div className="h-full w-full rounded-full bg-[#C8A96A]" />
                                                    </div>
                                                </td>
                                                <td className="px-4 py-2.5">
                                                    <span className="rounded-full bg-[#C8A96A]/20 px-2 py-0.5 text-[10px] font-bold text-[#7A6234] dark:text-[#E5C98E]">
                                                        Optimal (100%)
                                                    </span>
                                                </td>
                                                <td className="px-4 py-2.5 text-right font-mono">
                                                    -
                                                </td>
                                            </tr>

                                            {filteredRanking.map((row) => (
                                                <tr
                                                    key={row.code}
                                                    className={`transition-colors hover:bg-[#FAF7F1]/80 dark:hover:bg-white/[0.03] ${
                                                        row.rank === 1
                                                            ? 'bg-emerald-500/[0.04]'
                                                            : ''
                                                    }`}
                                                >
                                                    <td className="px-4 py-2.5 text-center">
                                                        <span
                                                            className={`inline-flex size-6 items-center justify-center rounded-lg font-mono text-[11px] font-bold ${
                                                                row.rank === 1
                                                                    ? 'bg-gradient-to-b from-[#E1C382] to-[#C49F57] text-[#0C1410]'
                                                                    : row.rank <=
                                                                        3
                                                                      ? 'bg-[#0B1B15] text-[#E8D2A0]'
                                                                      : 'bg-[#F2EDE2] text-[#3F4743] dark:bg-white/10 dark:text-[#CFCAC0]'
                                                            }`}
                                                        >
                                                            {row.rank}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-2.5 font-mono font-bold">
                                                        {row.code}
                                                    </td>
                                                    <td className="px-4 py-2.5">
                                                        <div className="font-bold text-[#111815] dark:text-[#FAF7F0]">
                                                            {row.name}
                                                        </div>
                                                        <div className="text-[11px] text-[#626A65] dark:text-[#9BA9A2]">
                                                            {row.sku} ·{' '}
                                                            {row.unit}
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-2.5">
                                                        {row.category}
                                                    </td>
                                                    <td className="px-4 py-2.5 text-center font-mono">
                                                        <span
                                                            className={
                                                                row.stock === 0
                                                                    ? 'font-bold text-rose-600 dark:text-rose-300'
                                                                    : ''
                                                            }
                                                        >
                                                            {row.stock}/
                                                            {row.min_stock}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-2.5 text-right font-mono">
                                                        {formatDecimal(
                                                            row.s_value,
                                                            6,
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-2.5 text-right font-mono font-bold text-[#0F3327] dark:text-[#E8D2A0]">
                                                        {formatDecimal(
                                                            row.k_value,
                                                            6,
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-2.5">
                                                        <div className="flex items-center gap-2">
                                                            <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#EFEAE0] dark:bg-white/10">
                                                                <div
                                                                    className="h-full rounded-full bg-gradient-to-r from-[#164234] to-[#C8A96A]"
                                                                    style={{
                                                                        width: `${Math.max(4, row.k_percent)}%`,
                                                                    }}
                                                                />
                                                            </div>
                                                            <span className="font-mono text-[10px]">
                                                                {row.k_percent}%
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-2.5">
                                                        <span
                                                            className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                                                row.priority_label ===
                                                                'Sangat Prioritas'
                                                                    ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                                                                    : row.priority_label ===
                                                                        'Prioritas Tinggi'
                                                                      ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                                                                      : 'bg-[#F2EDE2] text-[#4E5752] dark:bg-white/10 dark:text-[#B6C2BC]'
                                                            }`}
                                                        >
                                                            {row.priority_label}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-2.5 text-right font-mono">
                                                        {formatRupiah(
                                                            row.estimated_restock_cost,
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {/* Tab 2: Stage 1 Decision Matrix X + A0 */}
                            {activeTab === 'decision' && (
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[850px] border-collapse text-left text-xs">
                                        <thead>
                                            <tr
                                                className={
                                                    luxuryStyles.tableHeaderRow
                                                }
                                            >
                                                <th className="px-4 py-3">
                                                    Kode
                                                </th>
                                                <th className="px-4 py-3">
                                                    Alternatif
                                                </th>
                                                {calculation.criteria.map(
                                                    (c) => (
                                                        <th
                                                            key={c.code}
                                                            className="px-3 py-3 text-right"
                                                        >
                                                            <div>
                                                                {c.code} (
                                                                {
                                                                    c.attribute_type
                                                                }
                                                                )
                                                            </div>
                                                            <div className="text-[10px] font-normal normal-case">
                                                                w ={' '}
                                                                {c.weight.toFixed(
                                                                    4,
                                                                )}
                                                            </div>
                                                        </th>
                                                    ),
                                                )}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#EFEAE0] dark:divide-white/10">
                                            {calculation.decision_matrix.map(
                                                (row) => (
                                                    <tr
                                                        key={row.code}
                                                        className={
                                                            row.is_optimal
                                                                ? 'bg-[#0B1B15]/5 font-bold dark:bg-[#C8A96A]/10'
                                                                : 'hover:bg-[#FAF7F1]/70 dark:hover:bg-white/[0.03]'
                                                        }
                                                    >
                                                        <td className="px-4 py-2.5 font-mono font-bold">
                                                            {row.code}
                                                        </td>
                                                        <td className="px-4 py-2.5">
                                                            {row.name}
                                                        </td>
                                                        {calculation.criteria.map(
                                                            (c) => (
                                                                <td
                                                                    key={c.code}
                                                                    className="px-3 py-2.5 text-right font-mono"
                                                                >
                                                                    {formatCriterionValue(
                                                                        row
                                                                            .values[
                                                                            c
                                                                                .code
                                                                        ],
                                                                        c.unit,
                                                                    )}
                                                                </td>
                                                            ),
                                                        )}
                                                    </tr>
                                                ),
                                            )}
                                            <tr className="border-t-2 border-[#C8A96A]/40 bg-[#FAF7F1] font-bold dark:bg-white/[0.05]">
                                                <td className="px-4 py-2.5 font-mono">
                                                    &Sigma;x
                                                </td>
                                                <td className="px-4 py-2.5">
                                                    Jumlah Kolom (termasuk A0)
                                                </td>
                                                {calculation.criteria.map(
                                                    (c) => (
                                                        <td
                                                            key={c.code}
                                                            className="px-3 py-2.5 text-right font-mono"
                                                        >
                                                            {formatCriterionValue(
                                                                calculation
                                                                    .column_sums
                                                                    .raw[
                                                                    c.code
                                                                ],
                                                                c.unit,
                                                            )}
                                                        </td>
                                                    ),
                                                )}
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {/* Tab 3: Stage 2 Cost Reciprocal X* & Normalized Matrix R */}
                            {activeTab === 'normalized' && (
                                <div className="space-y-6 p-4 sm:p-5">
                                    <div className="rounded-xl border border-[#EDE7DA] bg-[#FAF7F1] p-3.5 text-xs leading-relaxed dark:border-white/10 dark:bg-white/[0.03]">
                                        <strong>Rumus Normalisasi ARAS:</strong>{' '}
                                        Kriteria <em>Benefit</em>:{' '}
                                        <code className="font-mono">
                                            r_ij = x_ij / &Sigma;x_ij
                                        </code>
                                        . Kriteria <em>Cost</em> (2 tahap):
                                        transformasi kebalikan{' '}
                                        <code className="font-mono">
                                            x*_ij = 1 / x_ij
                                        </code>
                                        , lalu{' '}
                                        <code className="font-mono">
                                            r_ij = x*_ij / &Sigma;x*_ij
                                        </code>
                                        .
                                    </div>

                                    <div className="overflow-x-auto rounded-xl border border-[#E5DFD2] dark:border-white/10">
                                        <table className="w-full min-w-[850px] border-collapse text-left text-xs">
                                            <thead>
                                                <tr
                                                    className={
                                                        luxuryStyles.tableHeaderRow
                                                    }
                                                >
                                                    <th className="px-4 py-3">
                                                        Kode
                                                    </th>
                                                    <th className="px-4 py-3">
                                                        Alternatif (Matriks R)
                                                    </th>
                                                    {calculation.criteria.map(
                                                        (c) => (
                                                            <th
                                                                key={c.code}
                                                                className="px-3 py-3 text-right"
                                                            >
                                                                r_{c.code} (
                                                                {
                                                                    c.attribute_type
                                                                }
                                                                )
                                                            </th>
                                                        ),
                                                    )}
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-[#EFEAE0] dark:divide-white/10">
                                                {calculation.normalized_matrix.map(
                                                    (row) => (
                                                        <tr
                                                            key={row.code}
                                                            className={
                                                                row.is_optimal
                                                                    ? 'bg-[#0B1B15]/5 font-bold dark:bg-[#C8A96A]/10'
                                                                    : 'hover:bg-[#FAF7F1]/70 dark:hover:bg-white/[0.03]'
                                                            }
                                                        >
                                                            <td className="px-4 py-2.5 font-mono font-bold">
                                                                {row.code}
                                                            </td>
                                                            <td className="px-4 py-2.5">
                                                                {row.name}
                                                            </td>
                                                            {calculation.criteria.map(
                                                                (c) => (
                                                                    <td
                                                                        key={
                                                                            c.code
                                                                        }
                                                                        className="px-3 py-2.5 text-right font-mono"
                                                                    >
                                                                        {formatDecimal(
                                                                            row
                                                                                .values[
                                                                                c
                                                                                    .code
                                                                            ],
                                                                            6,
                                                                        )}
                                                                    </td>
                                                                ),
                                                            )}
                                                        </tr>
                                                    ),
                                                )}
                                                <tr className="border-t-2 border-[#C8A96A]/40 bg-[#FAF7F1] font-bold dark:bg-white/[0.05]">
                                                    <td className="px-4 py-2.5 font-mono">
                                                        &Sigma;r
                                                    </td>
                                                    <td className="px-4 py-2.5">
                                                        Verifikasi Jumlah Kolom
                                                        Normalisasi (= 1,0000)
                                                    </td>
                                                    {calculation.criteria.map(
                                                        (c) => (
                                                            <td
                                                                key={c.code}
                                                                className="px-3 py-2.5 text-right font-mono text-emerald-700 dark:text-emerald-300"
                                                            >
                                                                {formatDecimal(
                                                                    calculation
                                                                        .column_sums
                                                                        .normalized[
                                                                        c.code
                                                                    ],
                                                                    4,
                                                                )}
                                                            </td>
                                                        ),
                                                    )}
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}

                            {/* Tab 4: Stage 3 Weighted Matrix V & Si/Ki */}
                            {activeTab === 'weighted' && (
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[920px] border-collapse text-left text-xs">
                                        <thead>
                                            <tr
                                                className={
                                                    luxuryStyles.tableHeaderRow
                                                }
                                            >
                                                <th className="px-4 py-3">
                                                    Kode
                                                </th>
                                                <th className="px-4 py-3">
                                                    Alternatif (Matriks V = R ×
                                                    W)
                                                </th>
                                                {calculation.criteria.map(
                                                    (c) => (
                                                        <th
                                                            key={c.code}
                                                            className="px-3 py-3 text-right"
                                                        >
                                                            v_{c.code} (w=
                                                            {c.weight.toFixed(
                                                                2,
                                                            )}
                                                            )
                                                        </th>
                                                    ),
                                                )}
                                                <th className="px-3 py-3 text-right">
                                                    Si = &Sigma;v
                                                </th>
                                                <th className="px-4 py-3 text-right">
                                                    Ki = Si / S0
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#EFEAE0] dark:divide-white/10">
                                            {calculation.weighted_matrix.map(
                                                (row) => (
                                                    <tr
                                                        key={row.code}
                                                        className={
                                                            row.is_optimal
                                                                ? 'bg-[#0B1B15]/5 font-bold dark:bg-[#C8A96A]/10'
                                                                : 'hover:bg-[#FAF7F1]/70 dark:hover:bg-white/[0.03]'
                                                        }
                                                    >
                                                        <td className="px-4 py-2.5 font-mono font-bold">
                                                            {row.code}
                                                        </td>
                                                        <td className="px-4 py-2.5">
                                                            {row.name}
                                                        </td>
                                                        {calculation.criteria.map(
                                                            (c) => (
                                                                <td
                                                                    key={c.code}
                                                                    className="px-3 py-2.5 text-right font-mono"
                                                                >
                                                                    {formatDecimal(
                                                                        row
                                                                            .values[
                                                                            c
                                                                                .code
                                                                        ],
                                                                        6,
                                                                    )}
                                                                </td>
                                                            ),
                                                        )}
                                                        <td className="px-3 py-2.5 text-right font-mono font-bold">
                                                            {formatDecimal(
                                                                row.s_value,
                                                                6,
                                                            )}
                                                        </td>
                                                        <td className="px-4 py-2.5 text-right font-mono font-bold text-[#0F3327] dark:text-[#E8D2A0]">
                                                            {formatDecimal(
                                                                row.k_value,
                                                                6,
                                                            )}
                                                        </td>
                                                    </tr>
                                                ),
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    </>
                )}
            </div>

            {/* Print Modal matching TaniPost print-modal pattern */}
            {isPrintOpen && calculation && recommendation && (
                <ModalPortal>
                    <div
                        className={`print-modal-backdrop ${luxuryStyles.modalBackdrop}`}
                    >
                        <div
                            role="dialog"
                            aria-modal="true"
                            className={`print-modal-card ${luxuryStyles.modalCard} flex max-h-[92dvh] w-full max-w-4xl flex-col bg-white text-black`}
                        >
                            <div className="no-print flex items-center justify-between border-b border-[#EFEAE0] px-5 py-3.5">
                                <span className="text-sm font-bold text-[#111815]">
                                    Pratinjau Cetak Hasil SPK ARAS
                                </span>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => window.print()}
                                        className={`${luxuryStyles.primaryBtn} px-4 py-1.5 text-xs`}
                                    >
                                        <Printer className="h-3.5 w-3.5" />
                                        <span>Cetak Sekarang</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setIsPrintOpen(false)}
                                        className="rounded-lg p-1.5 text-[#626A65] hover:bg-black/5"
                                    >
                                        <X className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>

                            <div className="overflow-y-auto p-6 text-xs text-neutral-900">
                                <div className="border-b-2 border-neutral-800 pb-3">
                                    <h1 className="text-lg font-bold uppercase">
                                        Laporan Hasil Perangkingan SPK Metode
                                        ARAS
                                    </h1>
                                    <p className="text-xs text-neutral-600">
                                        Toko Pertanian IkhsanTani — Kp.
                                        Cihideung Sasak, Cikajang, Garut
                                    </p>
                                </div>

                                <div className="mt-4 rounded-lg border border-neutral-300 bg-neutral-50 p-3">
                                    <strong>Rekomendasi #1:</strong>{' '}
                                    {recommendation.code} —{' '}
                                    {recommendation.name} (S1 ={' '}
                                    {formatDecimal(recommendation.s_value, 6)},
                                    K1 ={' '}
                                    {formatDecimal(recommendation.k_value, 6)} /{' '}
                                    {recommendation.k_percent}%).{' '}
                                    {recommendation.reason}
                                </div>

                                <table className="mt-4 w-full border-collapse border border-neutral-300 text-[11px]">
                                    <thead>
                                        <tr className="bg-neutral-100">
                                            <th className="border border-neutral-300 px-2 py-1.5 text-center">
                                                Rank
                                            </th>
                                            <th className="border border-neutral-300 px-2 py-1.5">
                                                Kode
                                            </th>
                                            <th className="border border-neutral-300 px-2 py-1.5">
                                                Nama Produk
                                            </th>
                                            <th className="border border-neutral-300 px-2 py-1.5">
                                                Kategori
                                            </th>
                                            <th className="border border-neutral-300 px-2 py-1.5 text-right">
                                                Si
                                            </th>
                                            <th className="border border-neutral-300 px-2 py-1.5 text-right">
                                                Ki
                                            </th>
                                            <th className="border border-neutral-300 px-2 py-1.5">
                                                Prioritas
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {calculation.ranking.map((row) => (
                                            <tr key={row.code}>
                                                <td className="border border-neutral-300 px-2 py-1 text-center font-mono">
                                                    {row.rank}
                                                </td>
                                                <td className="border border-neutral-300 px-2 py-1 font-mono">
                                                    {row.code}
                                                </td>
                                                <td className="border border-neutral-300 px-2 py-1">
                                                    {row.name}
                                                </td>
                                                <td className="border border-neutral-300 px-2 py-1">
                                                    {row.category}
                                                </td>
                                                <td className="border border-neutral-300 px-2 py-1 text-right font-mono">
                                                    {formatDecimal(
                                                        row.s_value,
                                                        6,
                                                    )}
                                                </td>
                                                <td className="border border-neutral-300 px-2 py-1 text-right font-mono font-bold">
                                                    {formatDecimal(
                                                        row.k_value,
                                                        6,
                                                    )}
                                                </td>
                                                <td className="border border-neutral-300 px-2 py-1">
                                                    {row.priority_label}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </ModalPortal>
            )}
        </div>
    );
}
