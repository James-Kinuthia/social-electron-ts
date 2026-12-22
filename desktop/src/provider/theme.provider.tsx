import { useEffect, useState, type ReactNode } from "react";
import { ThemeContext, type Theme, type ResolvedTheme } from "../context/theme.context";

// Must match the key used by the inline script in index.html
const STORAGE_KEY = "theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";

function is_theme(value: unknown): value is Theme {
    return value === "system" || value === "light" || value === "dark";
}

function read_stored_theme(): Theme {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (is_theme(stored)) return stored;
    } catch {
        // Storage can be unavailable, fall through to the default
    }
    return "system";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [theme, set_theme_state] = useState<Theme>(read_stored_theme);
    const [system_dark, set_system_dark] = useState<boolean>(() => window.matchMedia(DARK_QUERY).matches);

    const resolved_theme: ResolvedTheme = theme === "system" ? (system_dark ? "dark" : "light") : theme;

    // Follow the operating system while the user is on "system"
    useEffect(() => {
        const query = window.matchMedia(DARK_QUERY);
        const on_change = (event: MediaQueryListEvent) => set_system_dark(event.matches);

        query.addEventListener("change", on_change);
        return () => query.removeEventListener("change", on_change);
    }, []);

    // Keep other tabs or windows in step
    useEffect(() => {
        const on_storage = (event: StorageEvent) => {
            if (event.key === STORAGE_KEY) set_theme_state(read_stored_theme());
        };

        window.addEventListener("storage", on_storage);
        return () => window.removeEventListener("storage", on_storage);
    }, []);

    // Apply the result to <html>
    useEffect(() => {
        const root = document.documentElement;
        root.classList.toggle("dark", resolved_theme === "dark");
        root.style.colorScheme = resolved_theme;
    }, [resolved_theme]);

    function set_theme(next: Theme) {
        set_theme_state(next);
        try {
            localStorage.setItem(STORAGE_KEY, next);
        } catch {
            // The choice still applies for this session
        }
    }

    return (
        <ThemeContext.Provider value={{ theme, resolved_theme, set_theme }
        }>
            {children}
        </ThemeContext.Provider>
    );
}