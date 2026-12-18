import { Download, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import {
    GoldHairline,
    ModalPortal,
    luxuryStyles,
} from '@/components/luxury-ui';
import { usePwaInstall } from '@/hooks/use-pwa-install';

export function PwaInstallBanner() {
    const {
        canInstall,
        isBannerDismissed,
        isStandalone,
        installApp,
        dismissBanner,
    } = usePwaInstall();

    if (!canInstall || isBannerDismissed || isStandalone) {
        return null;
    }

    return (
        <section
            aria-label="Pasang aplikasi IkhsanTani"
            className="no-print relative overflow-hidden rounded-2xl border border-[#C8A96A]/35 bg-gradient-to-r from-[#0B1B15] via-[#10281F] to-[#0B1B15] p-3.5 text-[#FAF7F0] shadow-[0_14px_32px_-16px_rgba(11,27,21,0.5)] sm:px-5 sm:py-4"
        >
            <GoldHairline />

            <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C8A96A]/35 bg-white/[0.06] p-1">
                        <img
                            src="/images/ikhsantani-icon-192.png"
                            alt="Ikon IkhsanTani"
                            className="h-full w-full object-contain"
                        />
                    </div>
                    <div className="min-w-0">
                        <h2 className="text-xs font-bold tracking-tight text-[#FAF7F0] sm:text-sm">
                            Pasang Aplikasi IkhsanTani SPK ARAS
                        </h2>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-[#B6C2BC] sm:text-xs">
                            Akses matriks keputusan dan prioritas kulakan lebih
                            cepat dari layar utama perangkat Anda.
                        </p>
                    </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                    <button
                        type="button"
                        onClick={() => void installApp()}
                        className={`${luxuryStyles.goldBtn} min-h-[38px] flex-1 px-3.5 py-2 text-xs whitespace-nowrap sm:flex-none`}
                    >
                        <Download className="h-3.5 w-3.5 shrink-0" />
                        <span>Pasang Aplikasi</span>
                    </button>
                    <button
                        type="button"
                        onClick={dismissBanner}
                        aria-label="Tutup ajakan pasang aplikasi"
                        className="flex h-[38px] w-[38px] shrink-0 touch-manipulation items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-[#B6C2BC] transition-colors hover:bg-white/12 hover:text-white"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
            </div>
        </section>
    );
}

export function PwaAuthInstallPill() {
    const { canInstall, isStandalone, installApp } = usePwaInstall();

    if (!canInstall || isStandalone) {
        return null;
    }

    return (
        <button
            type="button"
            onClick={() => void installApp()}
            className="inline-flex min-h-[38px] touch-manipulation items-center justify-center gap-2 rounded-full border border-[#C8A96A]/45 bg-[#0B1B15]/85 px-4 py-1.5 text-xs font-semibold text-[#E8D2A0] shadow-xs backdrop-blur-md transition-all hover:border-[#C8A96A] hover:bg-[#0B1B15] lg:border-[#C8A96A]/40 lg:bg-[#FAF7F1] lg:text-[#0F3327] lg:hover:bg-white lg:dark:border-[#C8A96A]/35 lg:dark:bg-white/[0.06] lg:dark:text-[#E8D2A0]"
        >
            <Smartphone className="size-3.5 shrink-0" />
            <span>Pasang Aplikasi IkhsanTani</span>
        </button>
    );
}

export function IosInstallGuideModal() {
    const { isIosGuideOpen, isIosSafari, closeIosGuide } = usePwaInstall();

    if (!isIosGuideOpen) {
        return null;
    }

    return (
        <ModalPortal>
            <div className={`no-print ${luxuryStyles.modalBackdrop}`}>
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="ios-install-guide-title"
                    className={`${luxuryStyles.modalCard} flex max-h-[calc(100dvh-1.5rem)] w-full max-w-sm animate-in flex-col text-xs duration-150 zoom-in-95 fade-in sm:max-h-[90dvh]`}
                >
                    <GoldHairline />

                    <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#EFEAE0] px-4 py-3.5 sm:px-5 sm:py-4 dark:border-white/10">
                        <div className="min-w-0">
                            <h3
                                id="ios-install-guide-title"
                                className="text-sm font-bold text-[#111815] dark:text-[#FAF7F0]"
                            >
                                Pasang Aplikasi di iPhone / iPad
                            </h3>
                            <p className="text-[11px] text-[#626A65] dark:text-[#9BA9A2]">
                                Ikuti langkah singkat berikut untuk menambah ke
                                Layar Utama
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={closeIosGuide}
                            aria-label="Tutup panduan instalasi"
                            className="flex h-9 w-9 shrink-0 touch-manipulation items-center justify-center rounded-lg text-[#737B75] hover:bg-black/5 hover:text-[#111815] dark:text-[#9BA9A2] dark:hover:bg-white/10 dark:hover:text-white"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>

                    <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
                        {!isIosSafari && (
                            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-[11px] leading-relaxed text-amber-900 dark:text-amber-200">
                                Di iOS, pemasangan aplikasi layar utama paling
                                optimal dilakukan melalui browser{' '}
                                <strong>Safari</strong>.
                            </div>
                        )}

                        <div
                            className={`${luxuryStyles.subCard} flex items-start gap-3 p-3`}
                        >
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0B1B15] font-mono text-xs font-bold text-[#E8D2A0]">
                                1
                            </span>
                            <div className="space-y-1 text-[#2A322E] dark:text-[#DFDBD0]">
                                <p className="font-semibold">
                                    Ketuk tombol Bagikan (Share)
                                </p>
                                <p className="inline-flex items-center gap-1.5 text-[11px] text-[#626A65] dark:text-[#9BA9A2]">
                                    <Share className="h-3.5 w-3.5 shrink-0 text-[#0F3327] dark:text-[#E5C98E]" />
                                    <span>
                                        Cari ikon kotak dengan panah ke atas di
                                        bilah menu Safari.
                                    </span>
                                </p>
                            </div>
                        </div>

                        <div
                            className={`${luxuryStyles.subCard} flex items-start gap-3 p-3`}
                        >
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0B1B15] font-mono text-xs font-bold text-[#E8D2A0]">
                                2
                            </span>
                            <div className="space-y-1 text-[#2A322E] dark:text-[#DFDBD0]">
                                <p className="font-semibold">
                                    Pilih &quot;Tambah ke Layar Utama&quot;
                                </p>
                                <p className="inline-flex items-center gap-1.5 text-[11px] text-[#626A65] dark:text-[#9BA9A2]">
                                    <PlusSquare className="h-3.5 w-3.5 shrink-0 text-[#0F3327] dark:text-[#E5C98E]" />
                                    <span>
                                        Gulir menu ke bawah lalu ketuk{' '}
                                        <strong>Tambah ke Layar Utama</strong>.
                                    </span>
                                </p>
                            </div>
                        </div>

                        <div
                            className={`${luxuryStyles.subCard} flex items-start gap-3 p-3`}
                        >
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0B1B15] font-mono text-xs font-bold text-[#E8D2A0]">
                                3
                            </span>
                            <div className="space-y-1 text-[#2A322E] dark:text-[#DFDBD0]">
                                <p className="font-semibold">
                                    Ketuk &quot;Tambah&quot; di pojok kanan atas
                                </p>
                                <p className="text-[11px] text-[#626A65] dark:text-[#9BA9A2]">
                                    Ikon IkhsanTani akan langsung muncul di
                                    layar utama perangkat Anda.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="flex shrink-0 justify-end border-t border-[#EFEAE0] bg-[#FAF7F1]/85 px-4 py-3 sm:px-5 sm:py-3.5 dark:border-white/10 dark:bg-white/[0.03]">
                        <button
                            type="button"
                            onClick={closeIosGuide}
                            className={`${luxuryStyles.primaryBtn} min-h-[40px] w-full px-5 py-2 sm:min-h-[38px] sm:w-auto`}
                        >
                            Mengerti
                        </button>
                    </div>
                </div>
            </div>
        </ModalPortal>
    );
}
