import type { ReactNode } from 'react';
import { useEffect, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';

/**
 * Shared Tailwind utility token sets matching the IkhsanTani luxury emerald & champagne-gold theme.
 */
export const luxuryStyles = {
    card: 'relative overflow-hidden rounded-2xl border border-[#E5DFD2] bg-white/95 shadow-[0_18px_45px_-18px_rgba(15,23,20,0.08)] backdrop-blur-xl transition-all duration-200 dark:border-white/10 dark:bg-[#111715]/92 dark:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.6)]',
    subCard:
        'rounded-xl border border-[#EDE7DA] bg-[#FCFBF8]/80 transition-all dark:border-white/[0.08] dark:bg-white/[0.025]',
    input: 'w-full rounded-xl border border-[#DDD6C8] bg-[#FCFBF8] text-base text-[#141A17] shadow-2xs transition-all duration-200 placeholder:text-[#969D98] focus:border-[#0F3327] focus:bg-white focus:ring-[3px] focus:ring-[#0F3327]/12 focus:outline-none sm:text-sm dark:border-white/12 dark:bg-white/[0.04] dark:text-[#F5F2EB] dark:placeholder:text-[#6D7670] dark:focus:border-[#D4B26E] dark:focus:bg-white/[0.06] dark:focus:ring-[#D4B26E]/18',
    authInput:
        'h-10 rounded-xl border-[#DDD6C8] bg-[#FCFBF8] text-base text-[#141A17] shadow-xs transition-all duration-200 placeholder:text-[#969D98] focus-visible:border-[#0F3327] focus-visible:bg-white focus-visible:ring-[3px] focus-visible:ring-[#0F3327]/12 aria-invalid:border-red-500/80 aria-invalid:ring-red-500/15 sm:text-sm dark:border-white/12 dark:bg-white/[0.035] dark:text-[#F5F2EB] dark:placeholder:text-[#6D7670] dark:focus-visible:border-[#D4B26E] dark:focus-visible:bg-white/[0.06] dark:focus-visible:ring-[#D4B26E]/18',
    primaryBtn:
        'inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#0F3327]/15 bg-gradient-to-b from-[#164234] to-[#0C281F] font-semibold text-[#FAF7F0] shadow-[0_8px_20px_-8px_rgba(12,40,31,0.55)] transition-all hover:from-[#1B4E3E] hover:to-[#0F3327] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-55 dark:border-[#DFC180]/30 dark:from-[#E1C382] dark:to-[#C49F57] dark:text-[#0C1410] dark:hover:from-[#E9CE93] dark:hover:to-[#CEAA63]',
    goldBtn:
        'inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DFC180]/35 bg-gradient-to-b from-[#E1C382] to-[#C49F57] font-semibold text-[#0C1410] shadow-[0_10px_26px_-8px_rgba(212,178,110,0.45),inset_0_1px_0_rgba(255,255,255,0.4)] transition-all hover:from-[#E9CE93] hover:to-[#CEAA63] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-55',
    secondaryBtn:
        'inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DFD8CA] bg-white/90 font-medium text-[#2A322E] shadow-2xs transition-colors hover:border-[#C8A96A]/60 hover:bg-white dark:border-white/12 dark:bg-white/[0.05] dark:text-[#F4F1EA] dark:hover:border-[#D4B26E]/40 dark:hover:bg-white/[0.08]',
    heroGhostBtn:
        'inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] font-medium text-[#F5F2EB] backdrop-blur-md transition-colors hover:border-[#C8A96A]/45 hover:bg-white/[0.1]',
    modalBackdrop:
        'fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#060E0B]/70 pt-[max(0.75rem,env(safe-area-inset-top))] pr-[max(0.75rem,env(safe-area-inset-right))] pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] backdrop-blur-sm sm:p-4',
    modalCard:
        'relative my-auto overflow-hidden rounded-2xl border border-[#C8A96A]/25 bg-white/98 shadow-[0_28px_70px_-15px_rgba(0,0,0,0.45)] backdrop-blur-xl dark:border-white/12 dark:bg-[#111715]/96 dark:text-[#F4F1EA]',
    tableHeaderRow:
        'border-b border-[#E5DFD2] bg-[#F7F4EE]/90 text-[11px] font-semibold tracking-[0.08em] text-[#626A65] uppercase dark:border-white/10 dark:bg-white/[0.04] dark:text-[#9BA9A2]',
    pillGroup:
        'inline-flex rounded-xl border border-[#E5DFD2] bg-[#F7F4EE] p-0.5 dark:border-white/10 dark:bg-white/[0.04]',
    pillActive:
        'bg-[#0B1B15] font-semibold text-[#FAF7F0] shadow-2xs dark:bg-[#C8A96A]/25 dark:text-[#E8D2A0]',
    pillInactive:
        'text-[#626A65] hover:text-[#111815] dark:text-[#9BA9A2] dark:hover:text-[#FAF7F0]',
};

let activePortalModals = 0;
let previousBodyOverflow = '';

const emptySubscribe = () => () => {};
const getClientMounted = () => true;
const getServerMounted = () => false;

export function ModalPortal({ children }: { children: ReactNode }) {
    const isMounted = useSyncExternalStore(
        emptySubscribe,
        getClientMounted,
        getServerMounted,
    );

    useEffect(() => {
        if (!isMounted) return;

        if (activePortalModals === 0) {
            previousBodyOverflow = document.body.style.overflow;
            document.body.style.overflow = 'hidden';
        }

        activePortalModals += 1;

        return () => {
            activePortalModals = Math.max(0, activePortalModals - 1);
            if (activePortalModals === 0) {
                document.body.style.overflow = previousBodyOverflow;
            }
        };
    }, [isMounted]);

    if (!isMounted) return null;

    return createPortal(children, document.body);
}

export function GoldHairline({ className = '' }: { className?: string }) {
    return (
        <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#C8A96A]/70 to-transparent ${className}`}
        />
    );
}

type LuxuryPageHeaderProps = {
    eyebrow: string;
    title: string;
    description: string;
    actions?: ReactNode;
    children?: ReactNode;
};

export function LuxuryPageHeader({
    eyebrow,
    title,
    description,
    actions,
    children,
}: LuxuryPageHeaderProps) {
    return (
        <section className="relative overflow-hidden rounded-2xl border border-[#C8A96A]/25 bg-[#0B1B15] p-5 text-[#FAF7F0] shadow-[0_24px_60px_-18px_rgba(11,27,21,0.5)] sm:p-6">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden"
            >
                <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:48px_48px]" />
                <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[#1D5B45]/45 blur-[100px]" />
                <div className="absolute right-[-60px] bottom-[-60px] h-72 w-72 rounded-full bg-[#C8A96A]/18 blur-[110px]" />
                <GoldHairline />
            </div>

            <div className="relative z-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-2 rounded-full border border-[#C8A96A]/30 bg-[#C8A96A]/10 px-2.5 py-0.5 text-[10px] font-medium tracking-[0.16em] text-[#E6CE97] uppercase backdrop-blur-sm">
                        <span className="size-1.5 rounded-full bg-[#E6CE97]" />
                        <span>{eyebrow}</span>
                    </div>
                    <h1 className="text-xl font-bold tracking-tight text-[#FAF7F0] sm:text-2xl">
                        {title}
                    </h1>
                    <p className="max-w-2xl text-xs leading-relaxed text-[#B6C2BC] sm:text-sm">
                        {description}
                    </p>
                </div>

                {actions && (
                    <div className="flex flex-wrap items-center gap-2">
                        {actions}
                    </div>
                )}
            </div>

            {children && (
                <div className="relative z-10 mt-4 border-t border-white/10 pt-3.5">
                    {children}
                </div>
            )}
        </section>
    );
}
