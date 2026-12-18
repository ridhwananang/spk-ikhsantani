import { Head, router, useForm } from '@inertiajs/react';
import {
    AlertTriangle,
    Calculator,
    CheckCircle2,
    Edit3,
    Plus,
    RefreshCw,
    Scale,
    SlidersHorizontal,
    Sparkles,
    Table2,
    Trash2,
    X,
} from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import {
    GoldHairline,
    LuxuryPageHeader,
    ModalPortal,
    luxuryStyles,
} from '@/components/luxury-ui';
import { formatCriterionValue } from '@/lib/format';
import arasRoutes from '@/routes/aras';
import criteriaRoutes from '@/routes/criteria';
import type {
    ArasAlternative,
    ArasComputedCriterion,
    ArasCriterion,
    ArasMatrixRow,
    CriterionAttributeType,
    OptimalMode,
} from '@/types';

type CriteriaIndexProps = {
    criteria: ArasCriterion[];
    alternatives: ArasAlternative[];
    activeWeightSum: number;
    optimalPreview: ArasMatrixRow | null;
    previewCriteria: ArasComputedCriterion[];
    previewError: string | null;
};

type CriterionFormState = {
    code: string;
    name: string;
    attribute_type: CriterionAttributeType;
    weight: number;
    unit: string;
    description: string;
    optimal_mode: OptimalMode;
    manual_optimal_value: number | '';
    default_score: number;
    is_active: boolean;
};

export default function CriteriaIndex({
    criteria,
    alternatives,
    activeWeightSum,
    optimalPreview,
    previewCriteria,
    previewError,
}: CriteriaIndexProps) {
    const [isCriterionModalOpen, setIsCriterionModalOpen] = useState(false);
    const [editingCriterion, setEditingCriterion] =
        useState<ArasCriterion | null>(null);
    const [deletingCriterion, setDeletingCriterion] =
        useState<ArasCriterion | null>(null);

    const [editingCell, setEditingCell] = useState<{
        alternativeId: number;
        alternativeCode: string;
        alternativeName: string;
        criterionId: number;
        criterionCode: string;
        criterionName: string;
        unit: string | null;
        value: number;
    } | null>(null);

    const [isNormalizing, setIsNormalizing] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);
    const [isCalculating, setIsCalculating] = useState(false);

    const form = useForm<CriterionFormState>({
        code: '',
        name: '',
        attribute_type: 'benefit',
        weight: 0.1,
        unit: 'Skor',
        description: '',
        optimal_mode: 'auto',
        manual_optimal_value: '',
        default_score: 3,
        is_active: true,
    });

    const isWeightBalanced = Math.abs(activeWeightSum - 1) <= 0.005;

    const previewOptimalByCode: Record<string, ArasComputedCriterion> = {};
    for (const pc of previewCriteria) {
        previewOptimalByCode[pc.code] = pc;
    }

    const openAddCriterionModal = () => {
        form.clearErrors();
        form.setData({
            code: `C${criteria.length + 1}`,
            name: '',
            attribute_type: 'benefit',
            weight: 0.1,
            unit: 'Skor 1-5',
            description: '',
            optimal_mode: 'auto',
            manual_optimal_value: '',
            default_score: 3,
            is_active: true,
        });
        setEditingCriterion(null);
        setIsCriterionModalOpen(true);
    };

    const openEditCriterionModal = (criterion: ArasCriterion) => {
        form.clearErrors();
        form.setData({
            code: criterion.code,
            name: criterion.name,
            attribute_type: criterion.attributeType,
            weight: criterion.weight,
            unit: criterion.unit ?? '',
            description: criterion.description ?? '',
            optimal_mode: criterion.optimalMode,
            manual_optimal_value: criterion.manualOptimalValue ?? '',
            default_score: 3,
            is_active: criterion.isActive,
        });
        setEditingCriterion(criterion);
        setIsCriterionModalOpen(true);
    };

    const handleSaveCriterion = (e: FormEvent) => {
        e.preventDefault();
        const options = {
            preserveScroll: true,
            onSuccess: () => setIsCriterionModalOpen(false),
        };

        if (editingCriterion) {
            form.put(criteriaRoutes.update.url(editingCriterion.id), options);
        } else {
            form.post(criteriaRoutes.store.url(), options);
        }
    };

    const handleDeleteCriterion = () => {
        if (!deletingCriterion) return;
        router.delete(criteriaRoutes.destroy.url(deletingCriterion.id), {
            preserveScroll: true,
            onSuccess: () => setDeletingCriterion(null),
        });
    };

    const handleNormalizeWeights = () => {
        setIsNormalizing(true);
        router.post(
            criteriaRoutes.normalizeWeights.url(),
            {},
            {
                preserveScroll: true,
                onFinish: () => setIsNormalizing(false),
            },
        );
    };

    const handleSyncScores = () => {
        setIsSyncing(true);
        router.post(
            criteriaRoutes.syncScores.url(),
            {},
            {
                preserveScroll: true,
                onFinish: () => setIsSyncing(false),
            },
        );
    };

    const handleSaveCellScore = (e: FormEvent) => {
        e.preventDefault();
        if (!editingCell || editingCell.value <= 0) return;

        router.patch(
            criteriaRoutes.scores.update.url(),
            {
                alternative_id: editingCell.alternativeId,
                criterion_id: editingCell.criterionId,
                value: editingCell.value,
            },
            {
                preserveScroll: true,
                onSuccess: () => setEditingCell(null),
            },
        );
    };

    const handleRunCalculation = () => {
        setIsCalculating(true);
        router.post(
            arasRoutes.calculate.url(),
            {},
            {
                onFinish: () => setIsCalculating(false),
            },
        );
    };

    const activeCriteria = criteria.filter((c) => c.isActive);

    return (
        <div className="space-y-6">
            <Head title="Kriteria, Bobot & Matriks ARAS" />

            <LuxuryPageHeader
                eyebrow="Parameter Metode ARAS · Minimal 5 Kriteria"
                title="Kriteria, Bobot, Titik Optimal A0 & Matriks Keputusan"
                description="Atur jenis Benefit/Cost, bobot preferensi, nilai optimal A0 (otomatis atau target manual), dan nilai matriks keputusan X sebelum menjalankan perhitungan ARAS."
                actions={
                    <>
                        <button
                            type="button"
                            onClick={openAddCriterionModal}
                            className={`${luxuryStyles.heroGhostBtn} px-3.5 py-2 text-xs`}
                        >
                            <Plus className="h-3.5 w-3.5 text-[#E5C98E]" />
                            <span>Tambah Kriteria</span>
                        </button>
                        <button
                            type="button"
                            onClick={handleRunCalculation}
                            disabled={isCalculating}
                            className={`${luxuryStyles.goldBtn} px-4 py-2 text-xs`}
                        >
                            <Calculator className="h-3.5 w-3.5" />
                            <span>
                                {isCalculating
                                    ? 'Menghitung...'
                                    : 'Proses Hitung ARAS'}
                            </span>
                        </button>
                    </>
                }
            />

            {/* Weight Validation Banner */}
            <div
                className={`flex flex-col justify-between gap-3 rounded-2xl border px-4 py-3 text-xs sm:flex-row sm:items-center ${
                    isWeightBalanced
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-900 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-200'
                        : 'border-amber-500/40 bg-amber-500/10 text-amber-900 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-200'
                }`}
            >
                <div className="flex items-start gap-2.5 sm:items-center">
                    {isWeightBalanced ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 sm:mt-0 dark:text-emerald-400" />
                    ) : (
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 sm:mt-0 dark:text-amber-400" />
                    )}
                    <div>
                        <span className="font-bold">
                            Total Bobot Kriteria Aktif:{' '}
                            <span className="font-mono">
                                {activeWeightSum.toFixed(4)} (
                                {(activeWeightSum * 100).toFixed(2)}%)
                            </span>
                        </span>
                        <span className="ml-1.5 opacity-90">
                            {isWeightBalanced
                                ? '— Jumlah bobot tepat 1,00 (100%) dan siap diproses.'
                                : '— Total bobot belum tepat 1,00. Klik Normalisasi Bobot agar proporsinya tepat 100%.'}
                        </span>
                    </div>
                </div>

                {!isWeightBalanced && (
                    <button
                        type="button"
                        onClick={handleNormalizeWeights}
                        disabled={isNormalizing}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#0B1B15] px-3.5 py-1.5 text-xs font-semibold text-[#FAF7F0] hover:bg-[#164234]"
                    >
                        <Scale className="h-3.5 w-3.5 text-[#E5C98E]" />
                        <span>
                            {isNormalizing
                                ? 'Menormalkan...'
                                : 'Normalisasi Bobot ke 100%'}
                        </span>
                    </button>
                )}
            </div>

            {previewError && (
                <div className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4 text-xs text-rose-800 dark:text-rose-200">
                    {previewError}
                </div>
            )}

            {/* Section 1: Criteria Cards Grid */}
            <section className={`${luxuryStyles.card} p-5 sm:p-6`}>
                <GoldHairline />
                <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-1 inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] text-[#7A6234] uppercase dark:text-[#E5C98E]">
                            <SlidersHorizontal className="h-3 w-3" />
                            <span>Daftar Kriteria ({criteria.length})</span>
                        </div>
                        <h2 className="text-base font-bold text-[#111815] sm:text-lg dark:text-[#FAF7F0]">
                            Atribut Benefit/Cost, Bobot &amp; Alternatif Optimal
                            (A0)
                        </h2>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {criteria.map((c) => {
                        const previewMeta = previewOptimalByCode[c.code];

                        return (
                            <div
                                key={c.id}
                                className={`${luxuryStyles.subCard} flex flex-col justify-between p-4 ${
                                    !c.isActive ? 'opacity-55' : ''
                                }`}
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                            <span className="rounded-lg bg-[#0B1B15] px-2.5 py-1 font-mono text-xs font-bold text-[#E8D2A0]">
                                                {c.code}
                                            </span>
                                            <span
                                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                                    c.attributeType ===
                                                    'benefit'
                                                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                                        : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                                                }`}
                                            >
                                                {c.attributeType}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-1">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    openEditCriterionModal(c)
                                                }
                                                className="rounded-lg border border-[#E5DFD2] bg-white p-1.5 text-[#3F4743] hover:border-[#C8A96A] dark:border-white/12 dark:bg-white/[0.04] dark:text-[#CFCAC0]"
                                                title="Edit kriteria"
                                            >
                                                <Edit3 className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setDeletingCriterion(c)
                                                }
                                                className="rounded-lg border border-rose-500/20 bg-white p-1.5 text-rose-600 hover:bg-rose-500/10 dark:bg-white/[0.04] dark:text-rose-400"
                                                title="Hapus kriteria"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    </div>

                                    <h3 className="mt-2.5 text-sm font-bold text-[#111815] dark:text-[#FAF7F0]">
                                        {c.name}
                                    </h3>
                                    {c.description && (
                                        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#626A65] dark:text-[#9BA9A2]">
                                            {c.description}
                                        </p>
                                    )}
                                </div>

                                <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-[#E5DFD2] bg-white/80 p-2.5 text-xs dark:border-white/10 dark:bg-white/[0.03]">
                                    <div>
                                        <span className="block text-[10px] text-[#737B75]">
                                            Bobot (w)
                                        </span>
                                        <span className="font-mono font-bold text-[#7A6234] dark:text-[#E5C98E]">
                                            {c.weight.toFixed(2)} (
                                            {(c.weight * 100).toFixed(0)}%)
                                        </span>
                                    </div>
                                    <div>
                                        <span className="block text-[10px] text-[#737B75]">
                                            Optimal A0 (
                                            {c.optimalMode === 'manual'
                                                ? 'Kustom'
                                                : 'Auto'}
                                            )
                                        </span>
                                        <span className="font-mono font-bold text-[#0F3327] dark:text-emerald-300">
                                            {previewMeta
                                                ? formatCriterionValue(
                                                      previewMeta.optimal_value,
                                                      c.unit,
                                                  )
                                                : '-'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Section 2: Interactive Decision Matrix X + Row A0 */}
            <section className={`${luxuryStyles.card} overflow-hidden`}>
                <GoldHairline />
                <div className="flex flex-col justify-between gap-3 border-b border-[#EFEAE0] p-5 sm:flex-row sm:items-center sm:p-6 dark:border-white/10">
                    <div>
                        <div className="mb-1 inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] text-[#7A6234] uppercase dark:text-[#E5C98E]">
                            <Table2 className="h-3 w-3" />
                            <span>
                                Matriks Keputusan X ({alternatives.length}{' '}
                                Alternatif × {activeCriteria.length} Kriteria)
                            </span>
                        </div>
                        <h2 className="text-base font-bold text-[#111815] sm:text-lg dark:text-[#FAF7F0]">
                            Data Nilai Alternatif &amp; Baris Optimal A0
                        </h2>
                        <p className="text-xs text-[#626A65] dark:text-[#9BA9A2]">
                            Klik sel nilai manapun untuk mengubah skor evaluasi
                            secara langsung, lalu jalankan{' '}
                            <strong>Proses Hitung ARAS</strong>.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleSyncScores}
                        disabled={isSyncing}
                        className={`${luxuryStyles.secondaryBtn} shrink-0 px-3.5 py-2 text-xs`}
                    >
                        <RefreshCw
                            className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`}
                        />
                        <span>
                            {isSyncing
                                ? 'Menyinkronkan...'
                                : 'Sinkronkan dari Data Produk'}
                        </span>
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px] border-collapse text-left text-xs">
                        <thead>
                            <tr className={luxuryStyles.tableHeaderRow}>
                                <th className="px-4 py-3">Kode</th>
                                <th className="px-4 py-3">Alternatif Produk</th>
                                {activeCriteria.map((c) => (
                                    <th
                                        key={c.id}
                                        className="px-3 py-3 text-right"
                                    >
                                        <div className="font-mono font-bold text-[#111815] dark:text-[#FAF7F0]">
                                            {c.code} (
                                            {(c.weight * 100).toFixed(0)}
                                            %)
                                        </div>
                                        <div className="text-[10px] font-normal normal-case">
                                            {c.name} ·{' '}
                                            <span
                                                className={
                                                    c.attributeType ===
                                                    'benefit'
                                                        ? 'text-emerald-700 dark:text-emerald-300'
                                                        : 'text-rose-700 dark:text-rose-300'
                                                }
                                            >
                                                {c.attributeType}
                                            </span>
                                        </div>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EFEAE0] dark:divide-white/10">
                            {optimalPreview && (
                                <tr className="bg-[#0B1B15]/5 font-semibold dark:bg-[#C8A96A]/10">
                                    <td className="px-4 py-3">
                                        <span className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-b from-[#E1C382] to-[#C49F57] px-2 py-0.5 font-mono text-[11px] font-bold text-[#0C1410]">
                                            <Sparkles className="h-3 w-3" />
                                            A0
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="font-bold text-[#0F3327] dark:text-[#E8D2A0]">
                                            Alternatif Optimal (A0)
                                        </div>
                                        <div className="text-[11px] font-normal text-[#626A65] dark:text-[#9BA9A2]">
                                            Referensi Ideal (max Benefit / min
                                            Cost)
                                        </div>
                                    </td>
                                    {activeCriteria.map((c) => (
                                        <td
                                            key={c.id}
                                            className="px-3 py-3 text-right font-mono font-bold text-[#0F3327] dark:text-[#E8D2A0]"
                                        >
                                            {formatCriterionValue(
                                                optimalPreview.values[c.code],
                                                c.unit,
                                            )}
                                        </td>
                                    ))}
                                </tr>
                            )}

                            {alternatives.map((alt) => (
                                <tr
                                    key={alt.id}
                                    className="transition-colors hover:bg-[#FAF7F1]/80 dark:hover:bg-white/[0.03]"
                                >
                                    <td className="px-4 py-2.5">
                                        <span className="rounded-md bg-[#0B1B15] px-2 py-0.5 font-mono text-[11px] font-bold text-[#E8D2A0] dark:bg-[#C8A96A]/20">
                                            {alt.code}
                                        </span>
                                    </td>
                                    <td className="px-4 py-2.5">
                                        <div className="font-semibold text-[#111815] dark:text-[#FAF7F0]">
                                            {alt.name}
                                        </div>
                                        <div className="text-[11px] text-[#626A65] dark:text-[#9BA9A2]">
                                            {alt.category} · Stok {alt.stock}/
                                            {alt.minStock}
                                        </div>
                                    </td>
                                    {activeCriteria.map((c) => {
                                        const cellVal =
                                            alt.scoresByCriterionId[c.id] ?? 1;

                                        return (
                                            <td
                                                key={c.id}
                                                className="px-3 py-2.5 text-right"
                                            >
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setEditingCell({
                                                            alternativeId:
                                                                alt.id,
                                                            alternativeCode:
                                                                alt.code,
                                                            alternativeName:
                                                                alt.name,
                                                            criterionId: c.id,
                                                            criterionCode:
                                                                c.code,
                                                            criterionName:
                                                                c.name,
                                                            unit: c.unit,
                                                            value: cellVal,
                                                        })
                                                    }
                                                    className="rounded-lg border border-transparent px-2 py-1 font-mono font-medium transition-colors hover:border-[#C8A96A]/55 hover:bg-white dark:hover:bg-white/10"
                                                    title="Klik untuk ubah nilai sel"
                                                >
                                                    {formatCriterionValue(
                                                        cellVal,
                                                        c.unit,
                                                    )}
                                                </button>
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Criterion Add/Edit Modal */}
            {isCriterionModalOpen && (
                <ModalPortal>
                    <div className={luxuryStyles.modalBackdrop}>
                        <div
                            role="dialog"
                            aria-modal="true"
                            className={`${luxuryStyles.modalCard} flex max-h-[90dvh] w-full max-w-lg flex-col`}
                        >
                            <GoldHairline />
                            <div className="flex items-center justify-between border-b border-[#EFEAE0] px-5 py-4 dark:border-white/10">
                                <div>
                                    <h3 className="text-base font-bold">
                                        {editingCriterion
                                            ? `Edit Kriteria ${editingCriterion.code}`
                                            : 'Tambah Kriteria ARAS Baru'}
                                    </h3>
                                    <p className="text-xs text-[#626A65] dark:text-[#9BA9A2]">
                                        Atur bobot, jenis atribut
                                        (Benefit/Cost), serta parameter titik
                                        optimal A0.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setIsCriterionModalOpen(false)
                                    }
                                    className="rounded-lg p-1.5 text-[#737B75] hover:bg-black/5 dark:hover:bg-white/10"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>

                            <form
                                onSubmit={handleSaveCriterion}
                                className="flex min-h-0 flex-1 flex-col"
                            >
                                <div className="grid gap-3.5 overflow-y-auto p-5 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold">
                                            Kode Kriteria
                                        </label>
                                        <input
                                            type="text"
                                            value={form.data.code}
                                            onChange={(e) =>
                                                form.setData(
                                                    'code',
                                                    e.target.value,
                                                )
                                            }
                                            className={`${luxuryStyles.input} px-3 py-2 font-mono`}
                                            required
                                        />
                                        <InputError
                                            message={form.errors.code}
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold">
                                            Jenis Atribut
                                        </label>
                                        <select
                                            value={form.data.attribute_type}
                                            onChange={(e) =>
                                                form.setData(
                                                    'attribute_type',
                                                    e.target
                                                        .value as CriterionAttributeType,
                                                )
                                            }
                                            className={`${luxuryStyles.input} px-3 py-2`}
                                        >
                                            <option value="benefit">
                                                Benefit (Semakin besar semakin
                                                baik)
                                            </option>
                                            <option value="cost">
                                                Cost (Semakin kecil semakin
                                                baik)
                                            </option>
                                        </select>
                                    </div>
                                    <div className="sm:col-span-2">
                                        <label className="mb-1 block text-xs font-semibold">
                                            Nama Kriteria
                                        </label>
                                        <input
                                            type="text"
                                            value={form.data.name}
                                            onChange={(e) =>
                                                form.setData(
                                                    'name',
                                                    e.target.value,
                                                )
                                            }
                                            className={`${luxuryStyles.input} px-3 py-2`}
                                            required
                                        />
                                        <InputError
                                            message={form.errors.name}
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold">
                                            Bobot (w, misal 0.25)
                                        </label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0.01"
                                            max="100"
                                            value={form.data.weight}
                                            onChange={(e) =>
                                                form.setData(
                                                    'weight',
                                                    Number(e.target.value),
                                                )
                                            }
                                            className={`${luxuryStyles.input} px-3 py-2 font-mono`}
                                            required
                                        />
                                        <InputError
                                            message={form.errors.weight}
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold">
                                            Satuan Nilai
                                        </label>
                                        <input
                                            type="text"
                                            value={form.data.unit}
                                            onChange={(e) =>
                                                form.setData(
                                                    'unit',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Rp / Rasio / Skor 1-5"
                                            className={`${luxuryStyles.input} px-3 py-2`}
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold">
                                            Mode Nilai Optimal A0
                                        </label>
                                        <select
                                            value={form.data.optimal_mode}
                                            onChange={(e) =>
                                                form.setData(
                                                    'optimal_mode',
                                                    e.target
                                                        .value as OptimalMode,
                                                )
                                            }
                                            className={`${luxuryStyles.input} px-3 py-2`}
                                        >
                                            <option value="auto">
                                                Otomatis (max/min Data)
                                            </option>
                                            <option value="manual">
                                                Manual (Target Ideal Kustom)
                                            </option>
                                        </select>
                                    </div>
                                    {form.data.optimal_mode === 'manual' && (
                                        <div>
                                            <label className="mb-1 block text-xs font-semibold">
                                                Nilai Target Ideal A0
                                            </label>
                                            <input
                                                type="number"
                                                step="any"
                                                min="0.0001"
                                                value={
                                                    form.data
                                                        .manual_optimal_value
                                                }
                                                onChange={(e) =>
                                                    form.setData(
                                                        'manual_optimal_value',
                                                        e.target.value === ''
                                                            ? ''
                                                            : Number(
                                                                  e.target
                                                                      .value,
                                                              ),
                                                    )
                                                }
                                                className={`${luxuryStyles.input} px-3 py-2 font-mono`}
                                                required
                                            />
                                        </div>
                                    )}
                                    {!editingCriterion && (
                                        <div>
                                            <label className="mb-1 block text-xs font-semibold">
                                                Nilai Awal Default Alternatif
                                            </label>
                                            <input
                                                type="number"
                                                step="any"
                                                min="0.0001"
                                                value={form.data.default_score}
                                                onChange={(e) =>
                                                    form.setData(
                                                        'default_score',
                                                        Number(e.target.value),
                                                    )
                                                }
                                                className={`${luxuryStyles.input} px-3 py-2 font-mono`}
                                            />
                                        </div>
                                    )}
                                    <div className="sm:col-span-2">
                                        <label className="mb-1 block text-xs font-semibold">
                                            Deskripsi / Dasar Pengukuran
                                        </label>
                                        <textarea
                                            rows={3}
                                            value={form.data.description}
                                            onChange={(e) =>
                                                form.setData(
                                                    'description',
                                                    e.target.value,
                                                )
                                            }
                                            className={`${luxuryStyles.input} px-3 py-2`}
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center justify-end gap-2 border-t border-[#EFEAE0] bg-[#FAF7F1]/80 px-5 py-3.5 dark:border-white/10 dark:bg-white/[0.03]">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setIsCriterionModalOpen(false)
                                        }
                                        className={`${luxuryStyles.secondaryBtn} px-4 py-2 text-xs`}
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={form.processing}
                                        className={`${luxuryStyles.primaryBtn} px-5 py-2 text-xs`}
                                    >
                                        {form.processing
                                            ? 'Menyimpan...'
                                            : 'Simpan Kriteria'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </ModalPortal>
            )}

            {/* Edit Single Matrix Cell Modal */}
            {editingCell && (
                <ModalPortal>
                    <div className={luxuryStyles.modalBackdrop}>
                        <div
                            role="dialog"
                            aria-modal="true"
                            className={`${luxuryStyles.modalCard} w-full max-w-md p-5`}
                        >
                            <GoldHairline />
                            <h3 className="text-base font-bold">
                                Ubah Nilai Sel Matriks (
                                {editingCell.alternativeCode},{' '}
                                {editingCell.criterionCode})
                            </h3>
                            <p className="mt-1 text-xs text-[#626A65] dark:text-[#9BA9A2]">
                                {editingCell.alternativeName} —{' '}
                                {editingCell.criterionName}
                            </p>

                            <form
                                onSubmit={handleSaveCellScore}
                                className="mt-4 space-y-4"
                            >
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">
                                        Nilai Numerik (&gt; 0{' '}
                                        {editingCell.unit
                                            ? `· ${editingCell.unit}`
                                            : ''}
                                        )
                                    </label>
                                    <input
                                        type="number"
                                        step="any"
                                        min="0.0001"
                                        value={editingCell.value}
                                        onChange={(e) =>
                                            setEditingCell({
                                                ...editingCell,
                                                value: Number(e.target.value),
                                            })
                                        }
                                        className={`${luxuryStyles.input} px-3 py-2 font-mono`}
                                        autoFocus
                                        required
                                    />
                                </div>

                                <div className="flex justify-end gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setEditingCell(null)}
                                        className={`${luxuryStyles.secondaryBtn} px-4 py-2 text-xs`}
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="submit"
                                        className={`${luxuryStyles.primaryBtn} px-5 py-2 text-xs`}
                                    >
                                        Simpan Nilai
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </ModalPortal>
            )}

            {/* Delete Criterion Modal */}
            {deletingCriterion && (
                <ModalPortal>
                    <div className={luxuryStyles.modalBackdrop}>
                        <div
                            role="dialog"
                            aria-modal="true"
                            className={`${luxuryStyles.modalCard} w-full max-w-md p-5`}
                        >
                            <GoldHairline />
                            <h3 className="text-base font-bold">
                                Hapus Kriteria {deletingCriterion.code}?
                            </h3>
                            <p className="mt-2 text-xs text-[#626A65] dark:text-[#9BA9A2]">
                                Kriteria{' '}
                                <strong>{deletingCriterion.name}</strong> dan
                                seluruh nilai matriksnya akan dihapus.
                            </p>
                            <div className="mt-5 flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setDeletingCriterion(null)}
                                    className={`${luxuryStyles.secondaryBtn} px-4 py-2 text-xs`}
                                >
                                    Batal
                                </button>
                                <button
                                    type="button"
                                    onClick={handleDeleteCriterion}
                                    className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                                >
                                    Ya, Hapus
                                </button>
                            </div>
                        </div>
                    </div>
                </ModalPortal>
            )}
        </div>
    );
}
