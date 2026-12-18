import { Link, usePage } from '@inertiajs/react';
import { Layers, Lock, Moon, ShieldCheck, Sparkles, Sun } from 'lucide-react';
import AppLogoIcon from '@/components/app-logo-icon';
import { PwaAuthInstallPill } from '@/components/pwa-install-ui';
import { useAppearance } from '@/hooks/use-appearance';
import { resolveAppName } from '@/lib/utils';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

const highlights = [
    {
        icon: ShieldCheck,
        title: 'Evaluasi Keputusan Terstruktur',
        description:
            'Penilaian 25+ produk obat tanaman & pupuk menggunakan 6 kriteria Benefit dan Cost terukur.',
    },
    {
        icon: Layers,
        title: 'Metode ARAS (Additive Ratio Assessment)',
        description:
            'Perhitungan transparan dari Alternatif Optimal A0, normalisasi, pembobotan, hingga derajat utilitas Ki.',
    },
    {
        icon: Sparkles,
        title: 'Prioritas Kulakan Lebih Tepat Sasaran',
        description:
            'Membantu pengelola IkhsanTani mengalokasikan anggaran belanja stok ulang secara objektif.',
    },
];

function EditorialBackdrop({ className = '' }: { className?: string }) {
    return (
        <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
        >
            <div className="absolute inset-0 bg-[#0B1B15]" />
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:48px_48px]" />
            <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-[#1D5B45]/40 blur-[110px]" />
            <div className="absolute right-[-60px] bottom-[-60px] h-96 w-96 rounded-full bg-[#C8A96A]/18 blur-[120px]" />
            <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#07110D]/80 to-transparent" />
        </div>
    );
}

export default function AuthLuxuryLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { name } = usePage().props;
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const appName = resolveAppName(name);
    const isDark = resolvedAppearance === 'dark';

    return (
        <div className="relative min-h-dvh w-full overflow-x-clip bg-[#0B1B15] text-[#141A17] antialiased transition-colors duration-300 lg:h-dvh lg:overflow-hidden lg:bg-[#F7F4EE] dark:text-[#F4F1EA] lg:dark:bg-[#090D0B]">
            <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-0 hidden overflow-hidden lg:block"
            >
                <div className="absolute -top-32 right-[-10%] h-[420px] w-[420px] rounded-full bg-[#C8A96A]/15 blur-[110px] dark:bg-[#C8A96A]/10" />
                <div className="absolute -bottom-32 left-[20%] h-[380px] w-[380px] rounded-full bg-[#164A39]/10 blur-[120px] dark:bg-[#164A39]/20" />
            </div>

            <div className="relative mx-auto grid min-h-dvh w-full lg:h-full lg:grid-cols-12">
                <aside className="relative hidden h-full flex-col justify-between overflow-hidden border-r border-[#C8A96A]/15 bg-[#0B1B15] p-8 text-[#F6F3EC] lg:col-span-5 lg:flex xl:col-span-6 xl:p-11">
                    <EditorialBackdrop />

                    <div className="relative z-10 flex items-center justify-between">
                        <Link
                            href={home()}
                            className="group inline-flex items-center gap-3.5 focus-visible:outline-none"
                        >
                            <div className="flex size-11 items-center justify-center rounded-xl border border-[#C8A96A]/35 bg-white/[0.06] shadow-[0_8px_24px_-8px_rgba(0,0,0,0.6)] backdrop-blur-md transition-transform duration-300 group-hover:scale-105">
                                <AppLogoIcon className="size-7 [filter:drop-shadow(0_3px_8px_rgba(0,0,0,0.45))]" />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-base font-semibold tracking-tight text-[#FAF7F0]">
                                    {appName}
                                </span>
                                <span className="text-[10px] font-medium tracking-[0.2em] text-[#C8A96A]/85 uppercase">
                                    SPK Metode ARAS · Cikajang
                                </span>
                            </div>
                        </Link>
                    </div>

                    <div className="relative z-10 my-auto max-w-lg space-y-6 py-4">
                        <div className="inline-flex items-center gap-2 rounded-full border border-[#C8A96A]/30 bg-[#C8A96A]/10 px-3 py-1 text-[11px] font-medium tracking-[0.18em] text-[#E6CE97] uppercase backdrop-blur-sm">
                            <span className="size-1.5 rounded-full bg-[#E6CE97]" />
                            Sistem Pendukung Keputusan
                        </div>

                        <div className="space-y-3">
                            <h2 className="text-2xl leading-[1.15] font-semibold tracking-tight text-[#FAF7F0] xl:text-[32px]">
                                Prioritaskan kulakan obat &amp; pupuk dengan
                                metode ARAS.
                            </h2>
                            <p className="text-sm leading-relaxed text-[#B6C2BC]">
                                Masuk untuk mengelola alternatif produk nyata
                                Toko Pertanian IkhsanTani, mengatur bobot
                                kriteria, memproses matriks ARAS, dan meninjau
                                hasil perangkingan.
                            </p>
                        </div>

                        <div className="grid gap-2.5">
                            {highlights.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <div
                                        key={item.title}
                                        className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.035] p-3 backdrop-blur-md transition-colors duration-200 hover:border-[#C8A96A]/25 hover:bg-white/[0.055]"
                                    >
                                        <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border border-[#C8A96A]/25 bg-[#C8A96A]/10 text-[#E5C98E]">
                                            <Icon className="size-3.5" />
                                        </div>
                                        <div className="space-y-0.5">
                                            <p className="text-xs font-medium text-[#F5F2EB] xl:text-sm">
                                                {item.title}
                                            </p>
                                            <p className="text-xs leading-snug text-[#9BA9A2]">
                                                {item.description}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-[#95A39C]">
                        <div className="inline-flex items-center gap-2">
                            <span className="relative flex size-2">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                                <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
                            </span>
                            <span>Mesin ARAS siap digunakan</span>
                        </div>
                        <span suppressHydrationWarning>
                            &copy; {new Date().getFullYear()} {appName}
                        </span>
                    </div>
                </aside>

                <main className="relative flex min-h-dvh flex-col justify-between px-4 py-4 sm:px-8 sm:py-5 lg:col-span-7 lg:h-full lg:min-h-0 lg:overflow-y-auto lg:px-10 xl:col-span-6">
                    <EditorialBackdrop className="lg:hidden" />

                    <header className="relative z-10 mx-auto flex w-full max-w-[420px] shrink-0 items-center justify-between lg:max-w-none lg:justify-end">
                        <Link
                            href={home()}
                            className="inline-flex items-center gap-2.5 rounded-lg text-sm font-medium text-[#FAF7F0] transition-opacity hover:opacity-90 lg:hidden"
                        >
                            <span className="flex size-9 items-center justify-center rounded-xl border border-[#C8A96A]/35 bg-white/[0.06] shadow-xs backdrop-blur-md">
                                <AppLogoIcon className="size-6 [filter:drop-shadow(0_2px_6px_rgba(0,0,0,0.4))]" />
                            </span>
                            <span className="flex flex-col leading-tight">
                                <span className="font-semibold tracking-tight text-[#FAF7F0]">
                                    {appName}
                                </span>
                                <span className="text-[9px] font-medium tracking-[0.18em] text-[#C8A96A]/85 uppercase">
                                    SPK Metode ARAS
                                </span>
                            </span>
                        </Link>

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
                            className="inline-flex h-9 items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3 text-xs font-medium text-[#F5F2EB] shadow-xs backdrop-blur-md transition-all hover:border-[#D4B26E]/50 hover:text-white focus-visible:ring-[3px] focus-visible:ring-[#D4B26E]/25 focus-visible:outline-none lg:h-8 lg:border-[#DFD8CA] lg:bg-white/85 lg:text-[#3F4743] lg:hover:border-[#C8A96A]/60 lg:hover:text-[#111815] lg:focus-visible:ring-[#0F3327]/15 lg:dark:border-white/10 lg:dark:bg-white/[0.05] lg:dark:text-[#CFCAC0] lg:dark:hover:border-[#D4B26E]/40 lg:dark:hover:text-[#F6F3EC] lg:dark:focus-visible:ring-[#D4B26E]/20"
                        >
                            {isDark ? (
                                <>
                                    <Sun className="size-3.5 text-[#E5C98E]" />
                                    <span>Terang</span>
                                </>
                            ) : (
                                <>
                                    <Moon className="size-3.5 text-[#E5C98E] lg:text-[#0F3327]" />
                                    <span>Gelap</span>
                                </>
                            )}
                        </button>
                    </header>

                    <div className="relative z-10 mx-auto my-auto w-full max-w-[420px] py-4 lg:py-0">
                        <div className="relative overflow-hidden rounded-2xl border border-[#C8A96A]/25 bg-white/95 p-5 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.45),0_4px_16px_-4px_rgba(0,0,0,0.2)] backdrop-blur-xl sm:p-7 lg:border-[#E5DFD2] lg:shadow-[0_24px_60px_-15px_rgba(15,23,20,0.09),0_4px_16px_-4px_rgba(15,23,20,0.04)] dark:border-white/10 dark:bg-[#111715]/92 dark:shadow-[0_28px_70px_-15px_rgba(0,0,0,0.7)]">
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#C8A96A]/75 to-transparent"
                            />

                            <div className="mb-5 space-y-2.5">
                                <div className="inline-flex items-center gap-2 rounded-full border border-[#E6DFD2] bg-[#FAF7F1] px-2.5 py-0.5 text-[10px] font-medium tracking-[0.14em] text-[#7A6234] uppercase dark:border-[#C8A96A]/25 dark:bg-[#C8A96A]/10 dark:text-[#DFC180]">
                                    <span className="size-1.5 rounded-full bg-[#B5924C] dark:bg-[#DFC180]" />
                                    Akses Sistem SPK ARAS
                                </div>

                                <div className="space-y-1">
                                    <h1 className="text-xl font-semibold tracking-tight text-[#111815] sm:text-2xl dark:text-[#F6F3EC]">
                                        {title}
                                    </h1>
                                    {description && (
                                        <p className="text-xs leading-relaxed text-[#626A65] sm:text-sm dark:text-[#98A19B]">
                                            {description}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {children}
                        </div>
                    </div>

                    <footer className="relative z-10 mx-auto flex w-full max-w-[420px] shrink-0 flex-col items-center gap-2.5 text-center text-xs text-[#9BA9A2] lg:text-[#737B75] lg:dark:text-[#7D8680]">
                        <PwaAuthInstallPill />
                        <div className="flex items-center justify-center gap-2">
                            <Lock className="size-3.5 shrink-0 text-[#C8A96A]/85 lg:text-[#9B7E46] lg:dark:text-[#C8A96A]/80" />
                            <span>Dilindungi autentikasi sesi terenkripsi</span>
                        </div>
                    </footer>
                </main>
            </div>
        </div>
    );
}
