import type { ReactNode } from 'react';
import { IkhsanTaniNavbar } from '@/components/ikhsan-tani-navbar';
import { useFlashToast } from '@/hooks/use-flash-toast';

export default function IkhsanTaniLayout({
    children,
}: {
    children: ReactNode;
}) {
    useFlashToast();

    return (
        <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#F7F4EE] font-sans text-[#141A17] antialiased transition-colors duration-300 dark:bg-[#090D0B]">
            {/* Ambient background glow matching luxury auth canvas */}
            <div
                aria-hidden="true"
                className="no-print pointer-events-none fixed inset-0 overflow-hidden"
            >
                <div className="absolute -top-40 right-[-8%] h-[460px] w-[460px] rounded-full bg-[#C8A96A]/14 blur-[120px] dark:bg-[#C8A96A]/10" />
                <div className="absolute -bottom-40 left-[12%] h-[420px] w-[420px] rounded-full bg-[#164A39]/10 blur-[130px] dark:bg-[#164A39]/18" />
            </div>

            <IkhsanTaniNavbar />

            <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-3.5 py-5 pb-28 sm:px-6 sm:py-6 sm:pb-24 lg:px-8">
                {children}
            </main>
        </div>
    );
}
