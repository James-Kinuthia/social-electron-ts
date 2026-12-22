import type { ReactNode } from "react";

interface AuthLayoutProps {
    children: ReactNode;
};

export default function AuthLayout({ children }: AuthLayoutProps) {
    return (
        <div className="w-full h-screen flex flex-1 justify-center bg-background items-center mx-auto">
            <main className="flex-1 flex flex-col items-center justify-center px-lg pb-section">
                <div className="w-full max-w-[320px] flex flex-col gap-section">
                    <h1 className="font-inter text-center font-semibold text-headline-lg text-foreground">Quiet Ledger</h1>
                    <div className="flex flex-col items-center justify-center md:flex-row gap-input-x">
                        {children}
                    </div>
                </div>
            </main>
        </div>
    );
};