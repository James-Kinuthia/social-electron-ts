export interface UserRow {
    id: string;
    name: string;
    first_name: string;
    last_name: string;
    email: string;
    email_verified: boolean;
    avatar: string | null;
    theme: "system" | "dark" | "light";
    created_at: string;
    updated_at: string;
};

export interface UserRequest {
    name: string;
    first_name: string;
    last_name: string;
    email: string;
    email_verified: boolean;
    avatar: string | null;
    theme: "system" | "dark" | "light";
};

export interface UserResponse {
    name: string;
    first_name: string;
    last_name: string;
    email: string;
    email_verified: boolean;
    avatar: string | null;
    theme: "system" | "dark" | "light";
    created_at: Date;
};