import { Link, router, usePage } from '@inertiajs/react';
import {
    Award,
    Calculator,
    ChevronDown,
    LayoutDashboard,
    Moon,
    Package,
    SlidersHorizontal,
    Sun,
} from 'lucide-react';
import { useState } from 'react';
import AppLogoIcon from '@/components/app-logo-icon';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { UserMenuContent } from '@/components/user-menu-content';
import { useAppearance } from '@/hooks/use-appearance';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { useInitials } from '@/hooks/use-initials';
import { resolveAppName } from '@/lib/utils';
import { dashboard } from '@/routes';
import alternatives from '@/routes/alternatives';
import aras from '@/routes/aras';
import criteria from '@/routes/criteria';

export function IkhsanTaniNavbar() {
    const { auth, name, navCounts } = usePage().props;
    const { isCurrentOrParentUrl, isCurrentUrl } = useCurrentUrl();
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const getInitials = useInitials();
    const [isCalculating, setIsCalculating] = useState(false);

    const appName = resolveAppName(name);
    const isDark = resolvedAppearance === 'dark';

    const criticalCount = navCounts?.criticalAlternativesCount ?? 0;
    const criteriaCount = navCounts?.criteriaCount ?? 0;

    const isDashboard = isCurrentUrl(dashboard());
    const isAlternatives = isCurrentOrParentUrl(alternatives.index());
    const isCriteria = isCurrentOrParentUrl(criteria.index());
    const isAras = isCurrentOrParentUrl(aras.index());

    const navItems = [
        {
            label: 'Ringkasan',
            mobileLabel: 'Ringkasan',
            href: dashboard(),
            active: isDashboard,
            icon: LayoutDashboard,
            badge: 0,
            badgeTone: 'amber' as const,
        },
        {
            label: 'Alternatif Produk',
            mobileLabel: 'Alternatif',
            href: alternatives.index(),
            active: isAlternatives,
            icon: Package,
            badge: criticalCount,
            badgeTone: 'amber' as const,
        },
        {
            label: 'Kriteria & Matriks',
            mobileLabel: 'Kriteria',
            href: criteria.index(),
            active: isCriteria,
            icon: SlidersHorizontal,
            badge: criteriaCount,
            badgeTone: 'emerald' as const,
        },
        {
            label: 'Hasil ARAS',
            mobileLabel: 'ARAS',
            href: aras.index(),
            active: isAras,
            icon: Award,
            badge: 0,
            badgeTone: 'amber' as const,
        },
    ];

    const handleQuickCalculate = () => {
        setIsCalculating(true);
        router.post(
            aras.calculate.url(),
            {},
            {
                onFinish: () => setIsCalculating(false),
            },
        );
    };

    return (
        <>
            <header className="no-print sticky top-0 z-40 border-b border-[#E5DFD2]/90 bg-[#FCFBF8]/90 backdrop-blur-xl transition-colors duration-300 dark:border-white/10 dark:bg-[#0B1411]/90">
                <div
                    aria-hidden="true"
                    className="pointer-events-none h-[2px] w-full bg-gradient-to-r from-transparent via-[#C8A96A]/65 to-transparent"
                />

                <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
                    <div className="flex h-16 items-center justify-between gap-3">
                        {/* Zone 1: Brand Wordmark */}
                        <div className="flex shrink-0 items-center gap-3">
                            <Link
                                href={dashboard()}
                                className="group -m-1 flex items-center gap-2.5 rounded-xl p-1 text-left transition-opacity hover:opacity-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F3327]/30 dark:focus-visible:ring-[#D4B26E]/40"
                            >
                                <AppLogoIcon className="size-10 shrink-0 [filter:drop-shadow(0_5px_10px_rgba(11,27,21,0.3))_drop-shadow(0_1px_2px_rgba(200,169,106,0.4))] transition-transform duration-200 group-hover:scale-[1.05] sm:size-11 dark:[filter:drop-shadow(0_5px_14px_rgba(200,169,106,0.44))_drop-shadow(0_2px_4px_rgba(0,0,0,0.7))]" />
                                <div>
                                    <div className="flex items-center gap-1.5">
                                        <span className="block text-sm leading-tight font-bold tracking-tight whitespace-nowrap text-[#111815] sm:text-base dark:text-[#FAF7F0]">
                                            {appName}
                                        </span>
                                        <span className="hidden rounded-full border border-[#C8A96A]/35 bg-[#C8A96A]/12 px-2 py-0.5 text-[9px] font-semibold tracking-[0.14em] text-[#7A6234] uppercase sm:inline-block dark:border-[#C8A96A]/30 dark:text-[#E5C98E]">
                                            SPK ARAS
                                        </span>
                                    </div>
                                    <span className="block text-[10px] leading-tight font-medium tracking-[0.06em] whitespace-nowrap text-[#626A65] dark:text-[#9BA9A2]">
                                        Prioritas Kulakan · Cikajang
                                    </span>
                                </div>
                            </Link>
                        </div>

                        {/* Zone 2: Desktop Navigation Links */}
                        <nav className="hidden items-center gap-1 rounded-xl border border-[#E6DFD2]/80 bg-[#F5F1E8]/75 p-1 text-xs font-medium lg:flex dark:border-white/10 dark:bg-white/[0.035]">
                            {navItems.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <Link
                                        key={item.label}
                                        href={item.href}
                                        prefetch
                                        className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 whitespace-nowrap transition-all duration-150 ${
                                            item.active
                                                ? 'bg-[#0B1B15] font-semibold text-[#FAF7F0] shadow-xs dark:border dark:border-[#C8A96A]/30 dark:bg-[#C8A96A]/18 dark:text-[#E8D2A0]'
                                                : 'text-[#4E5752] hover:bg-white/80 hover:text-[#111815] dark:text-[#9BA9A2] dark:hover:bg-white/[0.06] dark:hover:text-[#FAF7F0]'
                                        }`}
                                    >
                                        <Icon
                                            className={`h-3.5 w-3.5 ${
                                                item.active
                                                    ? 'text-[#E5C98E]'
                                                    : 'text-[#1D5B45] dark:text-[#C8A96A]/80'
                                            }`}
                                        />
                                        <span>{item.label}</span>
                                        {item.badge > 0 && (
                                            <span
                                                className={`ml-0.5 rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none font-bold ${
                                                    item.badgeTone === 'emerald'
                                                        ? 'bg-emerald-500/15 text-emerald-800 dark:bg-emerald-400/20 dark:text-emerald-300'
                                                        : 'bg-amber-500/20 text-amber-800 dark:bg-amber-400/20 dark:text-amber-300'
                                                }`}
                                            >
                                                {item.badge}
                                            </span>
                                        )}
                                    </Link>
                                );
                            })}
                        </nav>

                        {/* Zone 3: Theme Toggle, Primary CTA & User Menu */}
                        <div className="flex shrink-0 items-center gap-2">
                            <button
                                type="button"
                                onClick={() =>
                                    updateAppearance(isDark ? 'light' : 'dark')
                                }
                                aria-label={
                                    isDark
                                        ? 'Ganti ke mode terang'
                                        : 'Ganti ke mode gelap'
                                }
                                title={
                                    isDark
                                        ? 'Ganti ke mode terang'
                                        : 'Ganti ke mode gelap'
                                }
                                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#DFD8CA] bg-white/90 px-2.5 text-xs font-medium text-[#3F4743] shadow-2xs transition-all hover:border-[#C8A96A]/60 hover:text-[#111815] focus-visible:ring-2 focus-visible:ring-[#0F3327]/20 focus-visible:outline-none sm:h-9 dark:border-white/12 dark:bg-white/[0.05] dark:text-[#CFCAC0] dark:hover:border-[#D4B26E]/45 dark:hover:text-[#FAF7F0]"
                            >
                                {isDark ? (
                                    <>
                                        <Sun className="size-3.5 text-[#E5C98E]" />
                                        <span className="hidden sm:inline">
                                            Terang
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <Moon className="size-3.5 text-[#0F3327]" />
                                        <span className="hidden sm:inline">
                                            Gelap
                                        </span>
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={handleQuickCalculate}
                                disabled={isCalculating}
                                className="hidden min-h-[36px] shrink-0 touch-manipulation items-center gap-1.5 rounded-xl border border-[#0F3327]/15 bg-gradient-to-b from-[#164234] to-[#0C281F] px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-[#FAF7F0] shadow-[0_8px_20px_-8px_rgba(12,40,31,0.55)] transition-all hover:from-[#1B4E3E] hover:to-[#0F3327] active:scale-[0.99] disabled:opacity-60 sm:flex dark:border-[#DFC180]/30 dark:from-[#E1C382] dark:to-[#C49F57] dark:text-[#0C1410] dark:hover:from-[#E9CE93] dark:hover:to-[#CEAA63]"
                            >
                                <Calculator className="h-3.5 w-3.5" />
                                <span>
                                    {isCalculating
                                        ? 'Menghitung...'
                                        : 'Proses Hitung ARAS'}
                                </span>
                            </button>

                            {auth.user && (
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <button
                                            type="button"
                                            className="flex h-10 items-center gap-1.5 rounded-xl border border-[#DFD8CA] bg-white/90 px-2 py-1 text-xs font-medium text-[#2A322E] shadow-2xs transition-colors hover:border-[#C8A96A]/55 hover:bg-white sm:h-9 dark:border-white/12 dark:bg-white/[0.05] dark:text-[#F4F1EA] dark:hover:bg-white/[0.08]"
                                            title={auth.user.name}
                                        >
                                            <Avatar className="h-6 w-6 rounded-full">
                                                <AvatarFallback className="bg-[#0B1B15] text-[10px] font-bold text-[#E8D2A0] dark:bg-[#C8A96A]/20 dark:text-[#E8D2A0]">
                                                    {getInitials(
                                                        auth.user.name,
                                                    )}
                                                </AvatarFallback>
                                            </Avatar>
                                            <ChevronDown className="h-3.5 w-3.5 text-[#737B75] dark:text-[#9BA9A2]" />
                                        </button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent
                                        className="w-56"
                                        align="end"
                                    >
                                        <UserMenuContent user={auth.user} />
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            )}
                        </div>
                    </div>

                    {/* Tablet Tab Bar */}
                    <div className="no-scrollbar hidden items-center gap-1.5 overflow-x-auto border-t border-[#E6DFD2]/70 py-2.5 text-xs sm:flex lg:hidden dark:border-white/10">
                        {navItems.map((item) => (
                            <Link
                                key={item.label}
                                href={item.href}
                                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium whitespace-nowrap transition-colors ${
                                    item.active
                                        ? 'bg-[#0B1B15] font-semibold text-[#FAF7F0] dark:border dark:border-[#C8A96A]/30 dark:bg-[#C8A96A]/20 dark:text-[#E8D2A0]'
                                        : 'text-[#4E5752] hover:bg-[#F2EDE2] dark:text-[#9BA9A2] dark:hover:bg-white/[0.06]'
                                }`}
                            >
                                <span>{item.label}</span>
                                {item.badge > 0 && (
                                    <span
                                        className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none font-bold ${
                                            item.badgeTone === 'emerald'
                                                ? 'bg-emerald-500/20 text-emerald-800 dark:text-emerald-300'
                                                : 'bg-amber-500/25 text-amber-800 dark:text-amber-300'
                                        }`}
                                    >
                                        {item.badge}
                                    </span>
                                )}
                            </Link>
                        ))}
                    </div>
                </div>
            </header>

            {/* Mobile Bottom Navigation Bar */}
            <nav className="no-print safe-bottom fixed right-0 bottom-0 left-0 z-40 border-t border-[#E5DFD2] bg-[#FCFBF8]/95 px-2 py-1.5 shadow-[0_-10px_30px_-15px_rgba(11,27,21,0.18)] backdrop-blur-xl sm:hidden dark:border-white/10 dark:bg-[#0B1411]/95">
                <div className="grid grid-cols-4 gap-1">
                    {navItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.label}
                                href={item.href}
                                className={`flex min-h-[46px] touch-manipulation flex-col items-center justify-center rounded-lg py-1.5 transition-colors ${
                                    item.active
                                        ? 'font-bold text-[#0F3327] dark:text-[#E5C98E]'
                                        : 'text-[#626A65] hover:text-[#111815] dark:text-[#9BA9A2]'
                                }`}
                            >
                                <span className="relative inline-flex items-center justify-center">
                                    <Icon className="h-5 w-5" />
                                    {item.badge > 0 && (
                                        <span
                                            className={`absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 font-mono text-[9px] leading-none font-bold text-white shadow-xs ${
                                                item.badgeTone === 'emerald'
                                                    ? 'bg-emerald-600'
                                                    : 'bg-amber-500'
                                            }`}
                                        >
                                            {item.badge}
                                        </span>
                                    )}
                                </span>
                                <span className="mt-0.5 text-[10px] leading-tight">
                                    {item.mobileLabel}
                                </span>
                            </Link>
                        );
                    })}
                </div>
            </nav>
        </>
    );
}
