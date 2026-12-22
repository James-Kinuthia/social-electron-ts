import { createContext } from 'react';
import { auth_client } from '../auth/auth-client';

export type SessionUser = typeof auth_client.$Infer.Session.user;

export type AuthContextValue = {
    user: SessionUser | null;
    is_loading: boolean;
    sign_in: (provider?: 'google' | 'github') => Promise<void>;
    sign_out: () => Promise<void>;
};

export const auth_context = createContext<AuthContextValue | null>(null);