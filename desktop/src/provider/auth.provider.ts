import { createElement, useEffect, useState, type ReactNode } from 'react';
import { auth_context, type SessionUser } from '../context/auth.context';

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, set_user] = useState<SessionUser | null>(null);
    const [is_loading, set_loading] = useState(true);

    useEffect(() => {
        // Plain browser tab (e.g. the web login page): no Electron bridges
        if (typeof window.onAuthenticated !== 'function') {
            set_loading(false);
            return;
        }

        const unsubscribers = [
            window.onAuthenticated((u) => { set_user(u as SessionUser | null); set_loading(false); }),
            window.onUserUpdated((u) => set_user(u as SessionUser | null)),
            window.onAuthError((ctx) => { console.error('Auth error:', ctx); set_loading(false); }),
        ];

        // If no stored session is announced, stop showing the loading state
        const timeout = setTimeout(() => set_loading(false), 1500);

        return () => {
            clearTimeout(timeout);
            unsubscribers.forEach((off) => typeof off === 'function' && off());
        };
    }, []);

    const value = {
        user,
        is_loading,
        sign_in: async (provider?: 'google' | 'github') => {
            await window.requestAuth(provider ? { provider } : undefined);
        },
        sign_out: async () => {
            await window.signOut();
            set_user(null);
        },
    };
    return createElement(auth_context.Provider, { value }, children);
}