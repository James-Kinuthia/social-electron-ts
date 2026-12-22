import { useEffect, useState } from 'react';
import { auth_client } from '../auth/auth-client';
import { Button } from "../components/ui/button";
import AuthLayout from "../components/layout/auth.layout";

type Provider = "google" | "github";

export default function LoginPage() {
    const search = new URLSearchParams(window.location.search);
    const is_electron_app = typeof window.requestAuth === 'function';
    const is_electron_flow = search.has('client_id');

    const [pending, set_pending] = useState<Provider | null>(null);
    const [error, set_error] = useState<string | null>(
        search.has("error") ? "Sign-in failed. Please try again" : null
    );

    useEffect(() => {
        if (is_electron_app || !is_electron_flow) return;
        const id = auth_client.ensureElectronRedirect();
        return () => clearTimeout(id);
    }, []);

    async function handle_social(provider: Provider) {
        set_error(null);
        set_pending(provider);

        try {
            if (is_electron_app) {
                await window.requestAuth({ provider });
                return;
            }

            const query = Object.fromEntries(
                ['client_id', 'state', 'code_challenge']
                    .map((k) => [k, search.get(k)])
                    .filter(([, v]) => v !== null)
            );
            const { error } = await auth_client.signIn.social({
                provider,
                ...(is_electron_flow ? {} : { callbackURL: `${window.location.origin}/` }),
                errorCallbackURL: `${window.location.origin}/login`,
                fetchOptions: { query }
            });

            if (error) set_error(error.message ?? "Couldn't sign in. Please try again");
        } catch (error) {
            set_error(error instanceof Error ? error.message : "Could not complete sign in. Please try again");
        }
    }

    return (
        <AuthLayout>
            {error && <p role="alert">{error}</p>}
            <Button onClick={() => handle_social('google')} disabled={pending !== null} variant='outline'>
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M17.64 9.2045C17.64 8.5663 17.5827 7.9527 17.4764 7.3636H9V10.845H13.8436C13.635 11.97 13.0009 12.9231 12.0477 13.5613V15.8195H14.9564C16.6582 14.2527 17.64 11.9454 17.64 9.2045Z" fill="#4285F4"></path>
                    <path d="M9 18C11.43 18 13.4673 17.1941 14.9564 15.8195L12.0477 13.5613C11.2418 14.1013 10.2109 14.4204 9 14.4204C6.65591 14.4204 4.67182 12.8372 3.96409 10.71H0.957275V13.0418C2.43818 15.9831 5.48182 18 9 18Z" fill="#34A853"></path>
                    <path d="M3.96409 10.71C3.78409 10.17 3.68182 9.5931 3.68182 9C3.68182 8.4068 3.78409 7.83 3.96409 7.29V4.9581H0.957275C0.347727 6.1731 0 7.5477 0 9C0 10.4522 0.347727 11.8268 0.957275 13.0418L3.96409 10.71Z" fill="#FBBC05"></path>
                    <path d="M9 3.5795C10.3214 3.5795 11.5077 4.0336 12.4405 4.9254L15.0218 2.344C13.4632 0.8918 11.4259 0 9 0C5.48182 0 2.43818 2.0168 0.957275 4.9581L3.96409 7.29C4.67182 5.1627 6.65591 3.5795 9 3.5795Z" fill="#EA4335"></path>
                </svg>
                <span data-design-text-token="label-lg" className="font-label text-foreground text-label-lg">Continue with Google</span>
            </Button>
            <Button onClick={() => handle_social('github')} disabled={pending !== null} variant="outline">
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"></path>
                </svg>
                <span data-design-text-token="label-lg" className="font-label text-label-lg text-foreground">Continue with GitHub</span>
            </Button>
        </AuthLayout>
    );
}