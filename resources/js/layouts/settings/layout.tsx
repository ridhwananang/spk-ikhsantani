import { Link } from '@inertiajs/react';
import { Palette, Shield, User } from 'lucide-react';
import type { PropsWithChildren } from 'react';
import {
    GoldHairline,
    LuxuryPageHeader,
    luxuryStyles,
} from '@/components/luxury-ui';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn, toUrl } from '@/lib/utils';
import { edit as editAppearance } from '@/routes/appearance';
import { edit } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';
import type { NavItem } from '@/types';

const sidebarNavItems: NavItem[] = [
    {
        title: 'Profil Akun',
        href: edit(),
        icon: User,
    },
    {
        title: 'Keamanan Sandi',
        href: editSecurity(),
        icon: Shield,
    },
    {
        title: 'Tampilan',
        href: editAppearance(),
        icon: Palette,
    },
];

export default function SettingsLayout({ children }: PropsWithChildren) {
    const { isCurrentOrParentUrl } = useCurrentUrl();

    return (
        <div className="space-y-6">
            <LuxuryPageHeader
                eyebrow="Preferensi & Keamanan Akun"
                title="Pengaturan Akun"
                description="Kelola data profil pengelola toko, kata sandi keamanan, dan tema tampilan layar."
            />

            <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
                <aside className="w-full lg:w-56 lg:shrink-0">
                    <nav
                        className={`${luxuryStyles.card} flex flex-row gap-1 overflow-x-auto p-1.5 lg:flex-col lg:p-2`}
                        aria-label="Pengaturan Akun"
                    >
                        {sidebarNavItems.map((item, index) => {
                            const Icon = item.icon;
                            const isActive = isCurrentOrParentUrl(item.href);

                            return (
                                <Link
                                    key={`${toUrl(item.href)}-${index}`}
                                    href={item.href}
                                    className={cn(
                                        'flex flex-1 items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium whitespace-nowrap transition-all lg:flex-none lg:justify-start lg:text-sm',
                                        isActive
                                            ? 'bg-[#0B1B15] font-semibold text-[#FAF7F0] shadow-xs dark:border dark:border-[#C8A96A]/35 dark:bg-[#C8A96A]/20 dark:text-[#E8D2A0]'
                                            : 'text-[#4E5752] hover:bg-[#F5F1E8] hover:text-[#111815] dark:text-[#9BA9A2] dark:hover:bg-white/[0.06] dark:hover:text-[#FAF7F0]',
                                    )}
                                >
                                    {Icon && (
                                        <Icon
                                            className={cn(
                                                'h-4 w-4 shrink-0',
                                                isActive
                                                    ? 'text-[#E5C98E]'
                                                    : 'text-[#7A6234] dark:text-[#C8A96A]',
                                            )}
                                        />
                                    )}
                                    <span>{item.title}</span>
                                </Link>
                            );
                        })}
                    </nav>
                </aside>

                <div className="min-w-0 flex-1">
                    <section className={`${luxuryStyles.card} p-5 sm:p-7`}>
                        <GoldHairline />
                        <div className="max-w-xl space-y-10">{children}</div>
                    </section>
                </div>
            </div>
        </div>
    );
}
