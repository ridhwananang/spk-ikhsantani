import { createInertiaApp } from '@inertiajs/react';
import { IosInstallGuideModal } from '@/components/pwa-install-ui';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import { initializePwaInstall } from '@/hooks/use-pwa-install';
import AuthLayout from '@/layouts/auth-layout';
import IkhsanTaniLayout from '@/layouts/ikhsan-tani-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { resolveAppName } from '@/lib/utils';

const appName = resolveAppName(import.meta.env.VITE_APP_NAME);

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => {
        switch (true) {
            case name === 'welcome':
                return null;
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('settings/'):
                return [IkhsanTaniLayout, SettingsLayout];
            default:
                return IkhsanTaniLayout;
        }
    },
    strictMode: true,
    withApp(app) {
        return (
            <TooltipProvider delayDuration={0}>
                {app}
                <Toaster />
                <IosInstallGuideModal />
            </TooltipProvider>
        );
    },
    progress: {
        color: '#047857',
    },
});

initializeTheme();
initializePwaInstall();
