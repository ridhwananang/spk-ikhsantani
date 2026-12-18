import { Head, router, useForm } from '@inertiajs/react';
import {
    AlertCircle,
    CheckCircle2,
    Database,
    Download,
    Edit3,
    Grid,
    List,
    Package,
    Plus,
    RotateCcw,
    Search,
    ToggleLeft,
    ToggleRight,
    Trash2,
    X,
} from 'lucide-react';
import type { FormEvent } from 'react';
import { useMemo, useState } from 'react';
import InputError from '@/components/input-error';
import {
    GoldHairline,
    LuxuryPageHeader,
    ModalPortal,
    luxuryStyles,
} from '@/components/luxury-ui';
import {
    formatArrayText,
    formatRupiah,
    matchesArrayKeyword,
} from '@/lib/format';
import alternativesRoutes from '@/routes/alternatives';
import type { ArasAlternative, CatalogProduct } from '@/types';

type AlternativesIndexProps = {
    alternatives: ArasAlternative[];
    categories: string[];
    catalogProducts: CatalogProduct[];
    existingCatalogIds: number[];
    initialLowStockOnly: boolean;
};

type AlternativeFormState = {
    code: string;
    sku: string;
    name: string;
    category: string;
    unit: string;
    cost_price: number;
    selling_price: number;
    stock: number;
    min_stock: number;
    demand_score: number;
    data_completeness_score: number;
    active_ingredient: string;
    target_pests: string;
    product_info_source: string;
    is_active: boolean;
};

export default function AlternativesIndex({
    alternatives,
    categories,
    catalogProducts,
    existingCatalogIds,
    initialLowStockOnly,
}: AlternativesIndexProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
    const [showLowStockOnly, setShowLowStockOnly] =
        useState<boolean>(initialLowStockOnly);
    const [displayMode, setDisplayMode] = useState<'auto' | 'table' | 'cards'>(
        'auto',
    );

    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isCatalogModalOpen, setIsCatalogModalOpen] = useState(false);
    const [catalogSearch, setCatalogSearch] = useState('');
    const [editingAlternative, setEditingAlternative] =
        useState<ArasAlternative | null>(null);
    const [deletingAlternative, setDeletingAlternative] =
        useState<ArasAlternative | null>(null);
    const [isResetting, setIsResetting] = useState(false);

    const form = useForm<AlternativeFormState>({
        code: '',
        sku: '',
        name: '',
        category: categories[0] ?? 'Fungisida',
        unit: '500 g',
        cost_price: 50000,
        selling_price: 65000,
        stock: 3,
        min_stock: 5,
        demand_score: 4,
        data_completeness_score: 3,
        active_ingredient: '',
        target_pests: '',
        product_info_source: '',
        is_active: true,
    });

    const categoryTabs = useMemo(() => ['Semua', ...categories], [categories]);

    const summary = useMemo(() => {
        const activeCount = alternatives.filter((a) => a.isActive).length;
        const lowCount = alternatives.filter((a) => a.isLowStock).length;
        const outCount = alternatives.filter((a) => a.stock === 0).length;

        return {
            total: alternatives.length,
            activeCount,
            lowCount,
            outCount,
        };
    }, [alternatives]);

    const nextSuggestedCode = useMemo(() => {
        let maxNum = 0;
        for (const alt of alternatives) {
            const match = /^A(\d+)$/i.exec(alt.code);
            if (match) {
                maxNum = Math.max(maxNum, Number(match[1]));
            }
        }

        return `A${String(maxNum + 1).padStart(2, '0')}`;
    }, [alternatives]);

    const openAddModal = () => {
        form.clearErrors();
        form.setData({
            code: nextSuggestedCode,
            sku: `PRD-${Date.now().toString().slice(-4)}`,
            name: '',
            category: categories[0] ?? 'Fungisida',
            unit: '500 g',
            cost_price: 50000,
            selling_price: 65000,
            stock: 3,
            min_stock: 5,
            demand_score: 4,
            data_completeness_score: 2,
            active_ingredient: '',
            target_pests: '',
            product_info_source: '',
            is_active: true,
        });
        setEditingAlternative(null);
        setIsAddModalOpen(true);
    };

    const openEditModal = (alt: ArasAlternative) => {
        form.clearErrors();
        form.setData({
            code: alt.code,
            sku: alt.sku,
            name: alt.name,
            category: alt.category,
            unit: alt.unit,
            cost_price: alt.costPrice,
            selling_price: alt.sellingPrice,
            stock: alt.stock,
            min_stock: alt.minStock,
            demand_score: alt.demandScore,
            data_completeness_score: alt.dataCompletenessScore,
            active_ingredient: formatArrayText(alt.activeIngredient),
            target_pests: formatArrayText(alt.targetPests),
            product_info_source: alt.productInfoSource ?? '',
            is_active: alt.isActive,
        });
        setEditingAlternative(alt);
        setIsAddModalOpen(true);
    };

    const handleSaveAlternative = (e: FormEvent) => {
        e.preventDefault();
        const options = {
            preserveScroll: true,
            onSuccess: () => setIsAddModalOpen(false),
        };

        if (editingAlternative) {
            form.put(
                alternativesRoutes.update.url(editingAlternative.id),
                options,
            );
        } else {
            form.post(alternativesRoutes.store.url(), options);
        }
    };

    const handleImportCatalogProduct = (productId: number) => {
        router.post(
            alternativesRoutes.importCatalog.url(),
            { catalog_product_id: productId, demand_score: 4 },
            { preserveScroll: true },
        );
    };

    const handleToggleActive = (alt: ArasAlternative) => {
        router.patch(
            alternativesRoutes.toggle.url(alt.id),
            {},
            { preserveScroll: true },
        );
    };

    const handleConfirmDelete = () => {
        if (!deletingAlternative) return;
        router.delete(alternativesRoutes.destroy.url(deletingAlternative.id), {
            preserveScroll: true,
            onSuccess: () => setDeletingAlternative(null),
        });
    };

    const handleResetDefaults = () => {
        setIsResetting(true);
        router.post(
            alternativesRoutes.reset.url(),
            {},
            {
                preserveScroll: true,
                onFinish: () => setIsResetting(false),
            },
        );
    };

    const filteredAlternatives = useMemo(() => {
        const keyword = searchQuery.trim().toLowerCase();

        return alternatives.filter((alt) => {
            const matchSearch =
                keyword === '' ||
                alt.code.toLowerCase().includes(keyword) ||
                alt.name.toLowerCase().includes(keyword) ||
                alt.sku.toLowerCase().includes(keyword) ||
                matchesArrayKeyword(alt.activeIngredient, keyword) ||
                matchesArrayKeyword(alt.targetPests, keyword);

            const matchCategory =
                selectedCategory === 'Semua' ||
                alt.category === selectedCategory;

            const matchLowStock = !showLowStockOnly || alt.isLowStock;

            return matchSearch && matchCategory && matchLowStock;
        });
    }, [alternatives, searchQuery, selectedCategory, showLowStockOnly]);

    const filteredCatalog = useMemo(() => {
        const kw = catalogSearch.trim().toLowerCase();

        return catalogProducts
            .filter(
                (p) =>
                    kw === '' ||
                    p.name.toLowerCase().includes(kw) ||
                    p.sku.toLowerCase().includes(kw) ||
                    p.category.toLowerCase().includes(kw),
            )
            .slice(0, 40);
    }, [catalogProducts, catalogSearch]);

    const existingIdSet = useMemo(
        () => new Set(existingCatalogIds),
        [existingCatalogIds],
    );

    return (
        <div className="space-y-5 sm:space-y-6">
            <Head title="Alternatif Produk SPK" />

            <LuxuryPageHeader
                eyebrow="Dataset Alternatif · Minimal 20 Alternatif"
                title="Manajemen Alternatif Produk Kulakan"
                description="Kelola daftar obat tanaman dan pupuk IkhsanTani yang dinilai dalam metode ARAS, lengkap dengan impor langsung dari 189 produk katalog toko."
                actions={
                    <>
                        <a
                            href={alternativesRoutes.export.url()}
                            className={`${luxuryStyles.heroGhostBtn} px-3.5 py-2 text-xs`}
                        >
                            <Download className="h-3.5 w-3.5 text-[#E5C98E]" />
                            <span>Ekspor CSV</span>
                        </a>
                        <button
                            type="button"
                            onClick={handleResetDefaults}
                            disabled={isResetting}
                            className={`${luxuryStyles.heroGhostBtn} px-3.5 py-2 text-xs`}
                            title="Kembalikan 25 produk dan 6 kriteria default IkhsanTani"
                        >
                            <RotateCcw className="h-3.5 w-3.5 text-[#E5C98E]" />
                            <span>
                                {isResetting
                                    ? 'Memulihkan...'
                                    : 'Reset 25 Data'}
                            </span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setIsCatalogModalOpen(true)}
                            className={`${luxuryStyles.heroGhostBtn} px-3.5 py-2 text-xs`}
                        >
                            <Database className="h-3.5 w-3.5 text-[#E5C98E]" />
                            <span>
                                Impor Katalog ({catalogProducts.length})
                            </span>
                        </button>
                        <button
                            type="button"
                            onClick={openAddModal}
                            className={`${luxuryStyles.goldBtn} px-4 py-2 text-xs`}
                        >
                            <Plus className="h-3.5 w-3.5" />
                            <span>Tambah Alternatif</span>
                        </button>
                    </>
                }
            />

            {/* Status Strip */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className={`${luxuryStyles.card} p-4`}>
                    <span className="text-[11px] font-semibold text-[#626A65] dark:text-[#9BA9A2]">
                        Alternatif Aktif ARAS
                    </span>
                    <div className="mt-1 flex items-baseline gap-2">
                        <span className="font-mono text-xl font-bold text-[#111815] dark:text-[#FAF7F0]">
                            {summary.activeCount}
                        </span>
                        <span
                            className={`text-[11px] font-semibold ${
                                summary.activeCount >= 20
                                    ? 'text-emerald-700 dark:text-emerald-300'
                                    : 'text-rose-600 dark:text-rose-400'
                            }`}
                        >
                            {summary.activeCount >= 20
                                ? 'Memenuhi Min ≥ 20'
                                : 'Kurang dari 20'}
                        </span>
                    </div>
                </div>
                <div className={`${luxuryStyles.card} p-4`}>
                    <span className="text-[11px] font-semibold text-[#626A65] dark:text-[#9BA9A2]">
                        Stok Kritis / Menipis
                    </span>
                    <div className="mt-1 font-mono text-xl font-bold text-amber-700 dark:text-amber-300">
                        {summary.lowCount}{' '}
                        <span className="font-sans text-xs font-normal text-[#626A65] dark:text-[#9BA9A2]">
                            item
                        </span>
                    </div>
                </div>
                <div className={`${luxuryStyles.card} p-4`}>
                    <span className="text-[11px] font-semibold text-[#626A65] dark:text-[#9BA9A2]">
                        Stok Habis (0)
                    </span>
                    <div className="mt-1 font-mono text-xl font-bold text-rose-700 dark:text-rose-300">
                        {summary.outCount}{' '}
                        <span className="font-sans text-xs font-normal text-[#626A65] dark:text-[#9BA9A2]">
                            item
                        </span>
                    </div>
                </div>
                <div className={`${luxuryStyles.card} p-4`}>
                    <span className="text-[11px] font-semibold text-[#626A65] dark:text-[#9BA9A2]">
                        Master Katalog Toko
                    </span>
                    <div className="mt-1 font-mono text-xl font-bold text-[#0F3327] dark:text-[#E8D2A0]">
                        {catalogProducts.length}{' '}
                        <span className="font-sans text-xs font-normal text-[#626A65] dark:text-[#9BA9A2]">
                            produk
                        </span>
                    </div>
                </div>
            </div>

            {/* Filter Toolbar */}
            <div className={`${luxuryStyles.card} space-y-3.5 p-4`}>
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="relative flex-1">
                        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#737B75]" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Cari kode (A01), nama produk, SKU, bahan aktif, atau hama..."
                            className={`${luxuryStyles.input} py-2.5 pr-4 pl-10`}
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setShowLowStockOnly((v) => !v)}
                            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                                showLowStockOnly
                                    ? 'border-amber-500/40 bg-amber-500/15 text-amber-800 dark:text-amber-300'
                                    : 'border-[#DFD8CA] bg-white text-[#4E5752] dark:border-white/12 dark:bg-white/[0.04] dark:text-[#B6C2BC]'
                            }`}
                        >
                            <AlertCircle className="h-3.5 w-3.5" />
                            <span>Stok Kritis Saja</span>
                        </button>

                        <div className={luxuryStyles.pillGroup}>
                            <button
                                type="button"
                                onClick={() => setDisplayMode('table')}
                                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs ${
                                    displayMode === 'table' ||
                                    displayMode === 'auto'
                                        ? luxuryStyles.pillActive
                                        : luxuryStyles.pillInactive
                                }`}
                            >
                                <List className="h-3.5 w-3.5" />
                                <span className="hidden sm:inline">Tabel</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setDisplayMode('cards')}
                                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs ${
                                    displayMode === 'cards'
                                        ? luxuryStyles.pillActive
                                        : luxuryStyles.pillInactive
                                }`}
                            >
                                <Grid className="h-3.5 w-3.5" />
                                <span className="hidden sm:inline">Kartu</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Category Tabs */}
                <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
                    {categoryTabs.map((cat) => (
                        <button
                            key={cat}
                            type="button"
                            onClick={() => setSelectedCategory(cat)}
                            className={`rounded-xl px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                                selectedCategory === cat
                                    ? 'bg-[#0B1B15] font-semibold text-[#FAF7F0] dark:bg-[#C8A96A]/25 dark:text-[#E8D2A0]'
                                    : 'border border-[#E5DFD2] bg-[#FAF7F1] text-[#4E5752] hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:text-[#9BA9A2]'
                            }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Alternatives Table / Cards */}
            {displayMode === 'cards' ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {filteredAlternatives.map((alt) => (
                        <div
                            key={alt.id}
                            className={`${luxuryStyles.card} flex flex-col justify-between p-4 ${
                                !alt.isActive ? 'opacity-60' : ''
                            }`}
                        >
                            <div>
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <span className="rounded-lg bg-[#0B1B15] px-2 py-0.5 font-mono text-xs font-bold text-[#E8D2A0]">
                                            {alt.code}
                                        </span>
                                        <span className="rounded-md bg-[#F7F4EE] px-2 py-0.5 text-[11px] font-medium text-[#626A65] dark:bg-white/10 dark:text-[#B6C2BC]">
                                            {alt.category}
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleToggleActive(alt)}
                                        className="text-xs font-semibold text-[#0F3327] dark:text-[#E5C98E]"
                                        title="Aktif/Nonaktifkan di ARAS"
                                    >
                                        {alt.isActive ? (
                                            <ToggleRight className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                                        ) : (
                                            <ToggleLeft className="h-5 w-5 text-[#737B75]" />
                                        )}
                                    </button>
                                </div>

                                <h3 className="mt-2.5 text-sm font-bold text-[#111815] dark:text-[#FAF7F0]">
                                    {alt.name}
                                </h3>
                                <p className="font-mono text-[11px] text-[#626A65] dark:text-[#9BA9A2]">
                                    {alt.sku} · {alt.unit}
                                </p>

                                <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-[#EDE7DA] bg-[#FCFBF8] p-2.5 text-xs dark:border-white/10 dark:bg-white/[0.03]">
                                    <div>
                                        <span className="block text-[10px] text-[#737B75]">
                                            Modal / Laba
                                        </span>
                                        <span className="font-mono font-semibold">
                                            {formatRupiah(alt.costPrice)}
                                        </span>
                                        <span className="block font-mono text-[11px] text-emerald-700 dark:text-emerald-300">
                                            +{formatRupiah(alt.unitMargin)}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="block text-[10px] text-[#737B75]">
                                            Stok / Min
                                        </span>
                                        <span
                                            className={`font-mono font-bold ${
                                                alt.stock === 0
                                                    ? 'text-rose-600 dark:text-rose-300'
                                                    : alt.isLowStock
                                                      ? 'text-amber-700 dark:text-amber-300'
                                                      : 'text-[#111815] dark:text-[#FAF7F0]'
                                            }`}
                                        >
                                            {alt.stock} / {alt.minStock}
                                        </span>
                                        <span className="block text-[11px] text-[#626A65] dark:text-[#9BA9A2]">
                                            Urgensi: {alt.stockUrgencyRatio}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-3 flex items-center justify-end gap-1.5 border-t border-[#EFEAE0] pt-2.5 dark:border-white/10">
                                <button
                                    type="button"
                                    onClick={() => openEditModal(alt)}
                                    className={`${luxuryStyles.secondaryBtn} px-2.5 py-1.5 text-xs`}
                                >
                                    <Edit3 className="h-3.5 w-3.5" />
                                    <span>Edit</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setDeletingAlternative(alt)}
                                    className="inline-flex items-center gap-1 rounded-xl border border-rose-500/25 bg-rose-500/10 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-500/20 dark:text-rose-300"
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className={`${luxuryStyles.card} overflow-hidden`}>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[920px] border-collapse text-left text-xs">
                            <thead>
                                <tr className={luxuryStyles.tableHeaderRow}>
                                    <th className="px-4 py-3">Kode</th>
                                    <th className="px-4 py-3">
                                        Produk &amp; Kemasan
                                    </th>
                                    <th className="px-4 py-3">Kategori</th>
                                    <th className="px-4 py-3 text-right">
                                        Modal (C3)
                                    </th>
                                    <th className="px-4 py-3 text-right">
                                        Laba/Unit (C2)
                                    </th>
                                    <th className="px-4 py-3 text-center">
                                        Stok / Min (C1)
                                    </th>
                                    <th className="px-4 py-3 text-right">
                                        Est. Restock (C4)
                                    </th>
                                    <th className="px-4 py-3 text-center">
                                        C5 · C6
                                    </th>
                                    <th className="px-4 py-3 text-center">
                                        Aktif
                                    </th>
                                    <th className="px-4 py-3 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#EFEAE0] dark:divide-white/10">
                                {filteredAlternatives.map((alt) => (
                                    <tr
                                        key={alt.id}
                                        className={`transition-colors hover:bg-[#FAF7F1]/80 dark:hover:bg-white/[0.03] ${
                                            !alt.isActive ? 'opacity-55' : ''
                                        }`}
                                    >
                                        <td className="px-4 py-3">
                                            <span className="rounded-lg bg-[#0B1B15] px-2 py-1 font-mono text-[11px] font-bold text-[#E8D2A0] dark:bg-[#C8A96A]/20">
                                                {alt.code}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="font-bold text-[#111815] dark:text-[#FAF7F0]">
                                                {alt.name}
                                            </div>
                                            <div className="font-mono text-[11px] text-[#626A65] dark:text-[#9BA9A2]">
                                                {alt.sku} · {alt.unit}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="rounded-full border border-[#E5DFD2] bg-[#FAF7F1] px-2.5 py-0.5 text-[11px] font-medium text-[#4E5752] dark:border-white/10 dark:bg-white/[0.04] dark:text-[#B6C2BC]">
                                                {alt.category}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-right font-mono font-medium">
                                            {formatRupiah(alt.costPrice)}
                                        </td>
                                        <td className="px-4 py-3 text-right font-mono font-semibold text-emerald-700 dark:text-emerald-300">
                                            {formatRupiah(alt.unitMargin)}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <span
                                                className={`inline-flex rounded-md px-2 py-0.5 font-mono text-[11px] font-bold ${
                                                    alt.stock === 0
                                                        ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                                                        : alt.isLowStock
                                                          ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                                                          : 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                                                }`}
                                            >
                                                {alt.stock}/{alt.minStock} (
                                                {alt.stockUrgencyRatio})
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-right font-mono">
                                            {formatRupiah(
                                                alt.estimatedRestockCost,
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-center font-mono">
                                            {alt.demandScore} ·{' '}
                                            {alt.dataCompletenessScore}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleToggleActive(alt)
                                                }
                                                className="inline-flex items-center justify-center"
                                                title={
                                                    alt.isActive
                                                        ? 'Nonaktifkan dari perhitungan'
                                                        : 'Aktifkan dalam perhitungan'
                                                }
                                            >
                                                {alt.isActive ? (
                                                    <ToggleRight className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                                                ) : (
                                                    <ToggleLeft className="h-5 w-5 text-[#737B75]" />
                                                )}
                                            </button>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <div className="inline-flex items-center gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openEditModal(alt)
                                                    }
                                                    className="rounded-lg border border-[#E5DFD2] p-1.5 text-[#3F4743] hover:bg-[#FAF7F1] dark:border-white/12 dark:text-[#CFCAC0] dark:hover:bg-white/10"
                                                    title="Edit alternatif"
                                                >
                                                    <Edit3 className="h-3.5 w-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setDeletingAlternative(
                                                            alt,
                                                        )
                                                    }
                                                    className="rounded-lg border border-rose-500/20 p-1.5 text-rose-600 hover:bg-rose-500/10 dark:text-rose-400"
                                                    title="Hapus alternatif"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Add/Edit Alternative Modal */}
            {isAddModalOpen && (
                <ModalPortal>
                    <div className={luxuryStyles.modalBackdrop}>
                        <div
                            role="dialog"
                            aria-modal="true"
                            className={`${luxuryStyles.modalCard} flex max-h-[90dvh] w-full max-w-2xl flex-col`}
                        >
                            <GoldHairline />
                            <div className="flex items-center justify-between border-b border-[#EFEAE0] px-5 py-4 dark:border-white/10">
                                <div>
                                    <h3 className="text-base font-bold">
                                        {editingAlternative
                                            ? `Edit Alternatif ${editingAlternative.code}`
                                            : 'Tambah Alternatif Baru'}
                                    </h3>
                                    <p className="text-xs text-[#626A65] dark:text-[#9BA9A2]">
                                        Nilai kriteria C1–C6 otomatis
                                        disinkronkan setelah disimpan.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setIsAddModalOpen(false)}
                                    className="rounded-lg p-1.5 text-[#737B75] hover:bg-black/5 dark:hover:bg-white/10"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>

                            <form
                                onSubmit={handleSaveAlternative}
                                className="flex min-h-0 flex-1 flex-col"
                            >
                                <div className="grid gap-3.5 overflow-y-auto p-5 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold">
                                            Kode Alternatif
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
                                            className={`${luxuryStyles.input} px-3 py-2`}
                                            required
                                        />
                                        <InputError
                                            message={form.errors.code}
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold">
                                            SKU Produk
                                        </label>
                                        <input
                                            type="text"
                                            value={form.data.sku}
                                            onChange={(e) =>
                                                form.setData(
                                                    'sku',
                                                    e.target.value,
                                                )
                                            }
                                            className={`${luxuryStyles.input} px-3 py-2`}
                                            required
                                        />
                                        <InputError message={form.errors.sku} />
                                    </div>
                                    <div className="sm:col-span-2">
                                        <label className="mb-1 block text-xs font-semibold">
                                            Nama Produk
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
                                            Kategori
                                        </label>
                                        <input
                                            type="text"
                                            value={form.data.category}
                                            onChange={(e) =>
                                                form.setData(
                                                    'category',
                                                    e.target.value,
                                                )
                                            }
                                            className={`${luxuryStyles.input} px-3 py-2`}
                                            required
                                        />
                                        <InputError
                                            message={form.errors.category}
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold">
                                            Satuan Kemasan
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
                                            className={`${luxuryStyles.input} px-3 py-2`}
                                            required
                                        />
                                        <InputError
                                            message={form.errors.unit}
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold">
                                            Harga Modal (Rp)
                                        </label>
                                        <input
                                            type="number"
                                            min={1}
                                            value={form.data.cost_price}
                                            onChange={(e) =>
                                                form.setData(
                                                    'cost_price',
                                                    Number(e.target.value),
                                                )
                                            }
                                            className={`${luxuryStyles.input} px-3 py-2 font-mono`}
                                            required
                                        />
                                        <InputError
                                            message={form.errors.cost_price}
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold">
                                            Harga Jual (Rp)
                                        </label>
                                        <input
                                            type="number"
                                            min={2}
                                            value={form.data.selling_price}
                                            onChange={(e) =>
                                                form.setData(
                                                    'selling_price',
                                                    Number(e.target.value),
                                                )
                                            }
                                            className={`${luxuryStyles.input} px-3 py-2 font-mono`}
                                            required
                                        />
                                        <InputError
                                            message={form.errors.selling_price}
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold">
                                            Stok Saat Ini
                                        </label>
                                        <input
                                            type="number"
                                            min={0}
                                            value={form.data.stock}
                                            onChange={(e) =>
                                                form.setData(
                                                    'stock',
                                                    Number(e.target.value),
                                                )
                                            }
                                            className={`${luxuryStyles.input} px-3 py-2 font-mono`}
                                            required
                                        />
                                        <InputError
                                            message={form.errors.stock}
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold">
                                            Batas Stok Minimum
                                        </label>
                                        <input
                                            type="number"
                                            min={1}
                                            value={form.data.min_stock}
                                            onChange={(e) =>
                                                form.setData(
                                                    'min_stock',
                                                    Number(e.target.value),
                                                )
                                            }
                                            className={`${luxuryStyles.input} px-3 py-2 font-mono`}
                                            required
                                        />
                                        <InputError
                                            message={form.errors.min_stock}
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold">
                                            Skor Permintaan Petani (C5: 1–5)
                                        </label>
                                        <input
                                            type="number"
                                            min={1}
                                            max={5}
                                            value={form.data.demand_score}
                                            onChange={(e) =>
                                                form.setData(
                                                    'demand_score',
                                                    Number(e.target.value),
                                                )
                                            }
                                            className={`${luxuryStyles.input} px-3 py-2 font-mono`}
                                            required
                                        />
                                        <InputError
                                            message={form.errors.demand_score}
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold">
                                            Skor Kelengkapan Data (C6: 1–4)
                                        </label>
                                        <input
                                            type="number"
                                            min={1}
                                            max={4}
                                            value={
                                                form.data
                                                    .data_completeness_score
                                            }
                                            onChange={(e) =>
                                                form.setData(
                                                    'data_completeness_score',
                                                    Number(e.target.value),
                                                )
                                            }
                                            className={`${luxuryStyles.input} px-3 py-2 font-mono`}
                                            required
                                        />
                                        <InputError
                                            message={
                                                form.errors
                                                    .data_completeness_score
                                            }
                                        />
                                    </div>
                                    <div className="sm:col-span-2">
                                        <label className="mb-1 block text-xs font-semibold">
                                            Bahan Aktif (pisahkan dengan titik
                                            koma ;)
                                        </label>
                                        <input
                                            type="text"
                                            value={form.data.active_ingredient}
                                            onChange={(e) =>
                                                form.setData(
                                                    'active_ingredient',
                                                    e.target.value,
                                                )
                                            }
                                            className={`${luxuryStyles.input} px-3 py-2`}
                                        />
                                    </div>
                                    <div className="sm:col-span-2">
                                        <label className="mb-1 block text-xs font-semibold">
                                            Sasaran Hama / Penyakit
                                        </label>
                                        <input
                                            type="text"
                                            value={form.data.target_pests}
                                            onChange={(e) =>
                                                form.setData(
                                                    'target_pests',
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
                                        onClick={() => setIsAddModalOpen(false)}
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
                                            : 'Simpan Alternatif'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </ModalPortal>
            )}

            {/* Import from Master Catalog Modal */}
            {isCatalogModalOpen && (
                <ModalPortal>
                    <div className={luxuryStyles.modalBackdrop}>
                        <div
                            role="dialog"
                            aria-modal="true"
                            className={`${luxuryStyles.modalCard} flex max-h-[85dvh] w-full max-w-3xl flex-col`}
                        >
                            <GoldHairline />
                            <div className="flex items-center justify-between border-b border-[#EFEAE0] px-5 py-4 dark:border-white/10">
                                <div>
                                    <h3 className="text-base font-bold">
                                        Impor dari Katalog IkhsanTani (189
                                        Produk)
                                    </h3>
                                    <p className="text-xs text-[#626A65] dark:text-[#9BA9A2]">
                                        Tambahkan produk nyata dari dataset{' '}
                                        <code className="font-mono">
                                            products_ikhsantani_master.csv
                                        </code>{' '}
                                        ke evaluasi ARAS.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setIsCatalogModalOpen(false)}
                                    className="rounded-lg p-1.5 text-[#737B75] hover:bg-black/5 dark:hover:bg-white/10"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>

                            <div className="border-b border-[#EFEAE0] p-4 dark:border-white/10">
                                <div className="relative">
                                    <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#737B75]" />
                                    <input
                                        type="text"
                                        value={catalogSearch}
                                        onChange={(e) =>
                                            setCatalogSearch(e.target.value)
                                        }
                                        placeholder="Cari nama produk, SKU, atau kategori..."
                                        className={`${luxuryStyles.input} py-2 pr-4 pl-10`}
                                    />
                                </div>
                            </div>

                            <div className="min-h-0 flex-1 divide-y divide-[#EFEAE0] overflow-y-auto px-5 py-2 dark:divide-white/10">
                                {filteredCatalog.map((item) => {
                                    const alreadyImported = existingIdSet.has(
                                        item.id,
                                    );

                                    return (
                                        <div
                                            key={item.id}
                                            className="flex items-center justify-between gap-3 py-3 text-xs"
                                        >
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2 font-bold text-[#111815] dark:text-[#FAF7F0]">
                                                    <Package className="h-3.5 w-3.5 shrink-0 text-[#C8A96A]" />
                                                    <span className="truncate">
                                                        {item.name}
                                                    </span>
                                                </div>
                                                <div className="mt-0.5 text-[11px] text-[#626A65] dark:text-[#9BA9A2]">
                                                    {item.sku} · {item.category}{' '}
                                                    · Stok {item.stock}/
                                                    {item.minStock} · Jual{' '}
                                                    {formatRupiah(
                                                        item.sellingPrice,
                                                    )}
                                                </div>
                                            </div>
                                            {alreadyImported ? (
                                                <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-500/12 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                                    <span>Sudah Masuk</span>
                                                </span>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleImportCatalogProduct(
                                                            item.id,
                                                        )
                                                    }
                                                    className={`${luxuryStyles.primaryBtn} shrink-0 px-3 py-1.5 text-[11px]`}
                                                >
                                                    <Plus className="h-3 w-3" />
                                                    <span>Pilih</span>
                                                </button>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </ModalPortal>
            )}

            {/* Delete Confirmation Modal */}
            {deletingAlternative && (
                <ModalPortal>
                    <div className={luxuryStyles.modalBackdrop}>
                        <div
                            role="dialog"
                            aria-modal="true"
                            className={`${luxuryStyles.modalCard} w-full max-w-md p-5`}
                        >
                            <GoldHairline />
                            <h3 className="text-base font-bold">
                                Hapus Alternatif {deletingAlternative.code}?
                            </h3>
                            <p className="mt-2 text-xs leading-relaxed text-[#626A65] dark:text-[#9BA9A2]">
                                Produk{' '}
                                <strong>{deletingAlternative.name}</strong> akan
                                dihapus dari daftar alternatif evaluasi SPK
                                ARAS.
                            </p>
                            <div className="mt-5 flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setDeletingAlternative(null)}
                                    className={`${luxuryStyles.secondaryBtn} px-4 py-2 text-xs`}
                                >
                                    Batal
                                </button>
                                <button
                                    type="button"
                                    onClick={handleConfirmDelete}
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
