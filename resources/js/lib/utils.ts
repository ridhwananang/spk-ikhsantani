import type { InertiaLinkProps } from '@inertiajs/react';
import { clsx } from 'clsx';
import type { ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function toUrl(url: NonNullable<InertiaLinkProps['href']>): string {
    return typeof url === 'string' ? url : url.url;
}

/**
 * Resolve the application brand name, falling back to IkhsanTani if unset or still set to the Laravel starter default.
 */
export function resolveAppName(name?: string | null): string {
    const trimmed = name?.trim();

    if (!trimmed || trimmed === 'Laravel') {
        return 'IkhsanTani';
    }

    return trimmed;
}
