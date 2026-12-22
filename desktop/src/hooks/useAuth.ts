import { useContext } from 'react';
import { auth_context } from '../context/auth.context';

export function useAuth() {
    const context = useContext(auth_context);
    if (!context) throw new Error('useAuth must be used inside <AuthProvider>');

    return context;
}