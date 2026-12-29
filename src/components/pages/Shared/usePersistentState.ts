import { useEffect, useState } from "react";

/** Prefix for everything this site saves, so it can all be cleared at once. */
export const STORAGE_PREFIX = "cryptography-guide:";

function read<T>(key: string, fallback: T): T {
    try {
        const raw = localStorage.getItem(STORAGE_PREFIX + key);
        if (raw === null) return fallback;
        const value = JSON.parse(raw) as unknown;
        // Ignore values saved by an older version in a different shape.
        if (typeof value !== typeof fallback || Array.isArray(value) !== Array.isArray(fallback)) return fallback;
        return value as T;
    } catch {
        return fallback;
    }
}

/**
 * Like useState, but the value is saved in the browser (localStorage) under
 * `key` and restored after a refresh. Storage failures (private browsing,
 * full storage) are ignored and it behaves like useState.
 */
export function usePersistentState<T>(key: string, initial: T) {
    const [value, setValue] = useState<T>(() => read(key, initial));

    useEffect(() => {
        try {
            // Don't keep defaults around: only what the user changed.
            if (JSON.stringify(value) === JSON.stringify(initial)) {
                localStorage.removeItem(STORAGE_PREFIX + key);
            } else {
                localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
            }
        } catch {
            // Storage unavailable: nothing to do.
        }
        // `initial` is a default; only changes to the value should save.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key, value]);

    return [value, setValue] as const;
}

/** Saved text and settings: everything under the prefix except preferences such as the theme. */
const isSavedWork = (key: string) => key.startsWith(STORAGE_PREFIX) && key !== `${STORAGE_PREFIX}theme`;

/** Removes all saved work (the theme choice stays). */
export function clearSavedWork() {
    try {
        Object.keys(localStorage)
            .filter(isSavedWork)
            .forEach(key => localStorage.removeItem(key));
    } catch {
        // Storage unavailable: nothing saved.
    }
}

/** Whether anything is saved. */
export function hasSavedWork() {
    try {
        return Object.keys(localStorage).some(isSavedWork);
    } catch {
        return false;
    }
}
