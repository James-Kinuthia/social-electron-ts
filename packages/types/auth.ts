import type { UserResponse } from "./users";

export interface AuthUser {
    id: string;
    email: string;
    first_name: string | null;
    last_name: string | null;
};

export interface AuthResponse {
    access_token: string;
    refresh_token: string;
    user: UserResponse;
};


export enum OAuthProviders {
    GOOGLE = 'google',
    GITHUB = 'github'
};

export enum TokenPurpose {
    VERIFY_EMAIL = 'verify_email',
    RESET_PASSWORD = 'reset_password'
};

export interface OAuthAccountRow {
    id: string;
    user_id: string;
    provider: OAuthProviders;
    provider_user_id: string;
    created_at: Date;
};

export interface EmailTokenRow {
    id: string;
    user_id: string;
    purpose: TokenPurpose;
    hashed_token: string;
    expires_on: Date;
    used_on: Date | null;
    created_at: Date;
};

export interface RefreshTokenRow {
    id: string;
    user_id: string;
    hashed_token: string;
    expires_on: Date;
    revoked_on: Date | null;
    created_at: Date;
};
