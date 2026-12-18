import { useSyncExternalStore } from 'react';
import { toast } from 'sonner';

interface BeforeInstallPromptEvent extends Event {
    readonly platforms: string[];
    readonly userChoice: Promise<{
        outcome: 'accepted' | 'dismissed';
        platform: string;
    }>;
    prompt: () => Promise<void>;
}

type NavigatorStandalone = Navigator & {
    standalone?: boolean;
};

export type PwaInstallSnapshot = {
    readonly isStandalone: boolean;
    readonly canInstallNatively: boolean;
    readonly isIos: boolean;
    readonly isIosSafari: boolean;
    readonly canInstall: boolean;
    readonly isBannerDismissed: boolean;
    readonly isIosGuideOpen: boolean;
};

const DISMISS_STORAGE_KEY = 'ikhsantani:pwa-banner-dismissed';

const SERVER_SNAPSHOT: PwaInstallSnapshot = {
    isStandalone: false,
    canInstallNatively: false,
    isIos: false,
    isIosSafari: false,
    canInstall: false,
    isBannerDismissed: true,
    isIosGuideOpen: false,
};

const listeners = new Set<() => void>();
let initialized = false;
let deferredPrompt: BeforeInstallPromptEvent | null = null;
let iosGuideOpen = false;
let cachedSnapshot: PwaInstallSnapshot = SERVER_SNAPSHOT;

function detectStandalone(): boolean {
    if (typeof window === 'undefined') return false;
    const nav = window.navigator as NavigatorStandalone;

    return (
        window.matchMedia('(display-mode: standalone)').matches ||
        nav.standalone === true
    );
}

function detectIos(): boolean {
    if (typeof window === 'undefined') return false;
    const ua = window.navigator.userAgent;

    return (
        /iPad|iPhone|iPod/.test(ua) ||
        (/Macintosh/.test(ua) && window.navigator.maxTouchPoints > 1)
    );
}

function detectIosSafari(isIosDevice: boolean): boolean {
    if (!isIosDevice || typeof window === 'undefined') return false;
    const ua = window.navigator.userAgent;

    return !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua) && /Safari/.test(ua);
}

function readBannerDismissed(): boolean {
    if (typeof window === 'undefined') return true;

    try {
        return window.localStorage.getItem(DISMISS_STORAGE_KEY) === '1';
    } catch {
        return false;
    }
}

function updateSnapshot(): void {
    const isStandalone = detectStandalone();
    const canInstallNatively = deferredPrompt !== null && !isStandalone;
    const isIos = detectIos();
    const isIosSafari = detectIosSafari(isIos);
    const canInstall = !isStandalone && (canInstallNatively || isIos);

    cachedSnapshot = {
        isStandalone,
        canInstallNatively,
        isIos,
        isIosSafari,
        canInstall,
        isBannerDismissed: readBannerDismissed(),
        isIosGuideOpen: iosGuideOpen,
    };
}

function notify(): void {
    updateSnapshot();
    listeners.forEach((listener) => listener());
}

export function initializePwaInstall(): void {
    if (typeof window === 'undefined' || initialized) return;

    initialized = true;
    updateSnapshot();

    window.addEventListener('beforeinstallprompt', (event) => {
        event.preventDefault();
        deferredPrompt = event as BeforeInstallPromptEvent;
        notify();
    });

    window.addEventListener('appinstalled', () => {
        deferredPrompt = null;
        iosGuideOpen = false;
        notify();
    });

    window
        .matchMedia('(display-mode: standalone)')
        .addEventListener('change', () => {
            notify();
        });
}

function subscribe(listener: () => void): () => void {
    if (typeof window !== 'undefined' && !initialized) {
        initializePwaInstall();
    }
    listeners.add(listener);

    return () => {
        listeners.delete(listener);
    };
}

function getClientSnapshot(): PwaInstallSnapshot {
    if (typeof window !== 'undefined' && !initialized) {
        initializePwaInstall();
    }

    return cachedSnapshot;
}

function getServerSnapshot(): PwaInstallSnapshot {
    return SERVER_SNAPSHOT;
}

export async function triggerPwaInstall(): Promise<
    'accepted' | 'dismissed' | 'guide' | 'unavailable'
> {
    if (typeof window === 'undefined') return 'unavailable';

    if (deferredPrompt) {
        const promptEvent = deferredPrompt;
        deferredPrompt = null;

        try {
            await promptEvent.prompt();
            const choice = await promptEvent.userChoice;
            notify();
            if (choice.outcome === 'accepted') {
                toast.success(
                    'Aplikasi IkhsanTani berhasil dipasang ke layar utama.',
                );
            }

            return choice.outcome;
        } catch {
            notify();

            return 'dismissed';
        }
    }

    if (detectIos() && !detectStandalone()) {
        iosGuideOpen = true;
        notify();

        return 'guide';
    }

    return 'unavailable';
}

export function dismissPwaBanner(): void {
    if (typeof window !== 'undefined') {
        try {
            window.localStorage.setItem(DISMISS_STORAGE_KEY, '1');
        } catch {
            // Ignore storage errors
        }
    }
    notify();
}

export function closeIosInstallGuide(): void {
    iosGuideOpen = false;
    notify();
}

export function usePwaInstall() {
    const snapshot = useSyncExternalStore(
        subscribe,
        getClientSnapshot,
        getServerSnapshot,
    );

    return {
        ...snapshot,
        installApp: triggerPwaInstall,
        dismissBanner: dismissPwaBanner,
        closeIosGuide: closeIosInstallGuide,
    };
}
