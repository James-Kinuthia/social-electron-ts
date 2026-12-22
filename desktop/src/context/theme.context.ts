import { createContext } from "react";

export type Theme = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

export interface ThemeContextValue {
    /** What the user picked: system, light or dark */
    theme: Theme;
    /** What is actually showing right now: light or dark */
    resolved_theme: ResolvedTheme;
    set_theme: (theme: Theme) => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);