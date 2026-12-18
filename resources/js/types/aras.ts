export type CriterionAttributeType = 'benefit' | 'cost';

export type OptimalMode = 'auto' | 'manual';

export type StoreInfo = {
    name: string;
    owner_name: string;
    phone: string;
    email: string | null;
    address: string;
    business_hours: string;
};

export type NavCounts = {
    criticalAlternativesCount: number;
    activeAlternativesCount: number;
    criteriaCount: number;
};

export type CatalogProduct = {
    id: number;
    sku: string;
    name: string;
    category: string;
    unit: string;
    costPrice: number | null;
    sellingPrice: number;
    stock: number;
    minStock: number;
    activeIngredient: string[];
    targetPests: string[];
    productInfoSource: string | null;
    isCostPriceEstimated: boolean;
};

export type ArasCriterion = {
    id: number;
    code: string;
    name: string;
    attributeType: CriterionAttributeType;
    weight: number;
    unit: string | null;
    sourceKey: string | null;
    description: string | null;
    optimalMode: OptimalMode;
    manualOptimalValue: number | null;
    sortOrder: number;
    isActive: boolean;
    optimalValue?: number | null;
};

export type ArasAlternative = {
    id: number;
    catalogProductId: number | null;
    code: string;
    sku: string;
    name: string;
    category: string;
    unit: string;
    costPrice: number;
    sellingPrice: number;
    unitMargin: number;
    stock: number;
    minStock: number;
    isLowStock: boolean;
    stockUrgencyRatio: number;
    estimatedRestockQty: number;
    estimatedRestockCost: number;
    demandScore: number;
    dataCompletenessScore: number;
    activeIngredient: string[];
    targetPests: string[];
    productInfoSource: string | null;
    notes: string | null;
    isActive: boolean;
    scores: Record<string, number>;
    scoresByCriterionId: Record<number, number>;
};

export type ArasRunSummary = {
    id: number;
    runCode: string;
    title: string;
    optimalMode: OptimalMode;
    alternativesCount: number;
    criteriaCount: number;
    s0Value: number;
    topAlternativeCode: string;
    topAlternativeName: string;
    topUtilityK: number;
    computedAt: string;
};

export type ArasComputedCriterion = {
    id: number;
    code: string;
    name: string;
    attribute_type: CriterionAttributeType;
    raw_weight: number;
    weight: number;
    unit: string | null;
    source_key: string | null;
    optimal_mode: OptimalMode;
    manual_optimal_value: number | null;
    optimal_value: number;
    optimal_source: OptimalMode;
};

export type ArasMatrixRow = {
    is_optimal: boolean;
    alternative_id: number | null;
    code: string;
    sku: string;
    name: string;
    category: string;
    unit: string;
    values: Record<string, number | null>;
    s_value?: number;
    k_value?: number;
};

export type ArasRankingRow = {
    rank: number;
    alternative_id: number | null;
    code: string;
    sku: string;
    name: string;
    category: string;
    unit: string;
    stock: number;
    min_stock: number;
    cost_price: number;
    selling_price: number;
    estimated_restock_cost: number;
    values: Record<string, number>;
    s_value: number;
    k_value: number;
    k_percent: number;
    priority_label: string;
};

export type ArasRecommendation = ArasRankingRow & {
    reason: string;
};

export type ArasCalculationPayload = {
    optimal_mode: OptimalMode;
    raw_weight_sum: number;
    alternatives_count: number;
    criteria_count: number;
    s0_value: number;
    k0_value: number;
    criteria: ArasComputedCriterion[];
    column_sums: {
        raw: Record<string, number | null>;
        cost_inverse: Record<string, number | null>;
        normalized: Record<string, number | null>;
    };
    decision_matrix: ArasMatrixRow[];
    cost_inverse_matrix: ArasMatrixRow[];
    normalized_matrix: ArasMatrixRow[];
    weighted_matrix: ArasMatrixRow[];
    ranking: ArasRankingRow[];
    recommendation: ArasRecommendation;
};
