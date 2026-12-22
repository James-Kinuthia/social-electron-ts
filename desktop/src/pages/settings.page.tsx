import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Button } from "../components/ui/button";
import { useTheme } from "../hooks/useTheme";
import toast from "react-hot-toast";
//import { auth_client } from "../auth/auth-client";

export default function SettingsPage() {
    const { user, sign_out } = useAuth();
    const { theme, set_theme } = useTheme();
    if (!user) return <Navigate to='/login' replace />;

    async function handle_signout() {
        try {
            await sign_out();
            toast.success("logout successful.");
        } catch (error) {
            console.error(error);
        }
    }

    return (
        <>
            <header>
                <h1 className="font-headline text-headline-lg text-foreground">Settings</h1>
            </header>

            <div className="flex flex-col justify-start items-start flex-1 divide-y divide-border border-t border-b border-border">
                <section className="py-lg flex flex-col w-full gap-md">
                    <h2 className="font-title text-title-md text-foreground">Account</h2>
                    <div className="flex flex-col gap-xs">
                        <p className="text-body-md text-foreground">{user.name}</p>
                        <p className="text-label-sm text-primary">{user.email}</p>
                    </div>
                </section>
                <section className="py-lg flex items-center w-full justify-between gap-lg">
                    <h2 className="font-title text-title-md text-foreground">Appearance</h2>
                    <div className="flex flex-row items-center gap-md">
                        <Button radioGroup="radio" aria-checked={theme === 'system'} onClick={() => { set_theme('system'); toast.success("theme applied to match device settings") }} className="w-fit cursor-pointer" variant="outline">
                            <span>System</span>
                        </Button>
                        <Button radioGroup="radio" aria-checked={theme === 'dark'} onClick={() => { set_theme('dark'); toast.success("dark mode applied") }} className="w-fit cursor-pointer" variant="outline">
                            <span>Dark</span>
                        </Button>
                        <Button radioGroup="radio" aria-checked={theme === 'light'} onClick={() => { set_theme('light'); toast.success("light mode applied") }} className="w-fit cursor-pointer" variant="outline">
                            <span>Light</span>
                        </Button>
                    </div>
                </section>
                <section className="py-lg flex items-start w-full justify-start">
                    <Button onClick={handle_signout} variant="tertiary">
                        <span className="font-sans text-body-md">Sign Out</span>
                    </Button>
                </section>
            </div>
        </>
    );
}