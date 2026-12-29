import { useSyncExternalStore } from "react";
import { STORAGE_PREFIX } from "../Shared/usePersistentState";

/**
 * The text being analysed, shared by every analysis page: you usually run
 * several analyses on one ciphertext, so switching analysis keeps it.
 * Saved in the browser like other tool state.
 */
export const ANALYSIS_TEXT_KEY = "analysis.text";
const STORAGE_KEY = STORAGE_PREFIX + ANALYSIS_TEXT_KEY;
/** Older versions saved a text per analysis, e.g. "analysis.entropy.text". */
const OLD_KEY = new RegExp(`^${STORAGE_PREFIX.replace(/[.]/g, "\\.")}analysis\\.[\\w-]+\\.text$`);

const listeners = new Set<() => void>();
/** Fallback when storage can't be written. */
let memory: string | null = null;

function parse(raw: string | null): string | null {
    if (raw === null) return null;
    try {
        const value = JSON.parse(raw) as unknown;
        return typeof value === "string" ? value : null;
    } catch {
        return null;
    }
}

/** Moves text saved by the old per-analysis boxes into the shared one, once. */
function migrate(): string {
    let found = "";
    try {
        for (const key of Object.keys(localStorage).filter(key => OLD_KEY.test(key)).sort()) {
            const value = parse(localStorage.getItem(key)) ?? "";
            if (!found && value.trim()) found = value;
            localStorage.removeItem(key);
        }
        if (found) localStorage.setItem(STORAGE_KEY, JSON.stringify(found));
    } catch {
        // Storage unavailable: start empty.
    }
    return found;
}

export function readAnalysisText(): string {
    try {
        return parse(localStorage.getItem(STORAGE_KEY)) ?? migrate();
    } catch {
        return "";
    }
}

export function writeAnalysisText(text: string) {
    try {
        if (text) localStorage.setItem(STORAGE_KEY, JSON.stringify(text));
        else localStorage.removeItem(STORAGE_KEY);
    } catch {
        // Storage unavailable or full: the text still updates for this visit.
        memory = text;
    }
    listeners.forEach(listener => listener());
}

function snapshot(): string {
    return memory ?? readAnalysisText();
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

/** [text, setText] for the shared analysis text. */
export function useAnalysisText(): [string, (text: string) => void] {
    const text = useSyncExternalStore(subscribe, snapshot, snapshot);
    return [text, writeAnalysisText];
}
