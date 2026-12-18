export function formatRupiah(num: number): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(num);
}

export function formatDecimal(
    value: number | null | undefined,
    digits = 4,
): string {
    if (value === null || value === undefined || Number.isNaN(value)) {
        return '-';
    }

    return value.toFixed(digits);
}

export function formatCriterionValue(
    value: number | null | undefined,
    unit: string | null | undefined,
): string {
    if (value === null || value === undefined || Number.isNaN(value)) {
        return '-';
    }

    if (unit === 'Rp') {
        return formatRupiah(Math.round(value));
    }

    if (Number.isInteger(value)) {
        return value.toLocaleString('id-ID');
    }

    return value.toFixed(4).replace(/\.?0+$/, '');
}

export function formatIndonesianToday(): string {
    return new Date().toLocaleDateString('id-ID', {
        dateStyle: 'long',
    });
}

export function formatArrayText(
    items: readonly string[] | null | undefined,
    separator = '; ',
): string {
    if (!items || items.length === 0) {
        return '';
    }

    return items
        .map((item) => item.trim())
        .filter((item) => item !== '')
        .join(separator);
}

export function matchesArrayKeyword(
    items: readonly string[] | null | undefined,
    keyword: string,
): boolean {
    if (!items || items.length === 0 || keyword === '') {
        return false;
    }

    return items.some((item) => item.toLowerCase().includes(keyword));
}
