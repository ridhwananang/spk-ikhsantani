import { usePage } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { resolveAppName } from '@/lib/utils';

export default function AppLogo() {
    const { name } = usePage().props;
    const appName = resolveAppName(name);

    return (
        <>
            <AppLogoIcon className="size-8 shrink-0 [filter:drop-shadow(0_3px_6px_rgba(11,27,21,0.32))] dark:[filter:drop-shadow(0_3px_8px_rgba(200,169,106,0.38))]" />
            <div className="ml-1.5 grid flex-1 text-left text-sm">
                <span className="mb-0.5 truncate leading-tight font-semibold">
                    {appName}
                </span>
            </div>
        </>
    );
}
