'use client'

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";

export default function ThemeSelector() {
    const { resolvedTheme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    const t = useTranslations('HomePage');

    useEffect(() => {
        setMounted(true);
    }, []);

    const isDark = mounted && resolvedTheme === "dark";

    const toggleTheme = () => {
        setTheme(isDark ? "light" : "dark");
    };

    return (
        <button
            type="button"
            role="switch"
            aria-checked={isDark}
            aria-label={isDark ? t('theme.light') : t('theme.dark')}
            onClick={toggleTheme}
            className="relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full border border-input bg-muted p-1 transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
            {/* Background track icons */}
            <Sun className="ml-1 h-3.5 w-3.5 text-amber-500 transition-opacity duration-300 opacity-100 dark:opacity-40" />
            <Moon className="ml-auto mr-1 h-3.5 w-3.5 text-slate-400 transition-opacity duration-300 opacity-40 dark:opacity-100" />

            {/* Sliding thumb */}
            <span
                className={`pointer-events-none absolute left-1 flex h-6 w-6 items-center justify-center rounded-full bg-background shadow-sm ring-1 ring-border transition-transform duration-300 ease-in-out ${isDark ? "translate-x-6" : "translate-x-0"
                    }`}
            >
                {isDark ? (
                    <Moon className="h-3.5 w-3.5 text-indigo-400" />
                ) : (
                    <Sun className="h-3.5 w-3.5 text-amber-500" />
                )}
            </span>
        </button>
    );
}