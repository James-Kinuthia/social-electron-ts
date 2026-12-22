import { useAuth } from '../hooks/useAuth';
import { createElement, Fragment, type ReactNode } from 'react';

export function RequireAuth({ children, fallback }: { children: ReactNode; fallback: ReactNode }) {
    const { user, is_loading } = useAuth();
    if (is_loading) return createElement('p', null, 'loading');
    return createElement(Fragment, null, user ? children : fallback);
};