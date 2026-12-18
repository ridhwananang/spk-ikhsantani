import type { NavCounts, StoreInfo } from '@/types/aras';
import type { Auth } from '@/types/auth';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            store: StoreInfo;
            navCounts: NavCounts | null;
            sidebarOpen: boolean;
            [key: string]: unknown;
        };
    }
}
