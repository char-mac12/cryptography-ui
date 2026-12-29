import { STORAGE_PREFIX } from "./usePersistentState";
import { ANALYSIS_TEXT_KEY, readAnalysisText } from "../AnalysisPage/analysisText";

/**
 * Share links carry a tool's saved state (what usePersistentState stores
 * under "<storageKey>.<name>") in the address, e.g.
 * #/workshop/vigenere?share=<data>. Opening one writes that state into the
 * browser before the app starts, so every tool supports sharing without
 * any code of its own.
 */

const SHARE_PARAM = "share";
/** Ignore absurdly large links rather than filling storage. */
const MAX_SHARE_LENGTH = 200_000;

function encode(value: unknown): string {
    const bytes = new TextEncoder().encode(JSON.stringify(value));
    let binary = "";
    bytes.forEach(byte => { binary += String.fromCharCode(byte); });
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decode(data: string): unknown {
    const base64 = data.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(base64 + "=".repeat((4 - (base64.length % 4)) % 4));
    return JSON.parse(new TextDecoder().decode(Uint8Array.from(binary, char => char.charCodeAt(0))));
}

/** The storage key a route's state is saved under, or null if it has none. */
export function storageKeyForPath(pathname: string): string | null {
    const workshop = pathname.match(/^\/workshop\/([\w-]+)$/);
    if (workshop) return workshop[1];
    const analysis = pathname.match(/^\/analysis\/([\w-]+)$/);
    if (analysis) return `analysis.${analysis[1]}`;
    return null;
}

/** Everything currently saved for this storage key, by name. */
function savedState(storageKey: string): Record<string, unknown> {
    const prefix = `${STORAGE_PREFIX}${storageKey}.`;
    const state: Record<string, unknown> = {};
    try {
        for (const key of Object.keys(localStorage)) {
            if (key.startsWith(prefix)) state[key.slice(prefix.length)] = JSON.parse(localStorage.getItem(key)!);
        }
    } catch {
        // Storage unavailable or corrupt: share what we have.
    }
    // Every analysis shares one text (see analysisText.ts).
    if (storageKey.startsWith("analysis.")) {
        const text = readAnalysisText();
        if (text) state.text = text;
    }
    return state;
}

/** A link that opens this page with its current text and settings. */
export function shareLink(pathname: string, location: Pick<Location, "origin" | "pathname"> = window.location): string {
    const storageKey = storageKeyForPath(pathname);
    const base = `${location.origin}${location.pathname}#${pathname}`;
    if (!storageKey) return base;
    return `${base}?${SHARE_PARAM}=${encode(savedState(storageKey))}`;
}

/**
 * If the address is a share link, saves its state for that page and returns
 * the address without the share data (so a refresh doesn't re-apply it).
 * Returns null when there's nothing to apply.
 */
export function applyShareLink(hash: string): string | null {
    const match = hash.match(/^#([^?]*)\?(.*)$/);
    if (!match) return null;
    const [, pathname, query] = match;
    const params = new URLSearchParams(query);
    const data = params.get(SHARE_PARAM);
    if (data === null) return null;

    params.delete(SHARE_PARAM);
    const rest = params.toString();
    const cleaned = `#${pathname}${rest ? `?${rest}` : ""}`;

    const storageKey = storageKeyForPath(pathname);
    if (!storageKey || data.length > MAX_SHARE_LENGTH) return cleaned;

    try {
        const state = decode(data);
        if (typeof state !== "object" || state === null || Array.isArray(state)) return cleaned;
        const prefix = `${STORAGE_PREFIX}${storageKey}.`;
        // Replace this page's saved state with the shared one.
        Object.keys(localStorage).filter(key => key.startsWith(prefix)).forEach(key => localStorage.removeItem(key));
        for (const [name, value] of Object.entries(state)) {
            if (!/^[\w-]+$/.test(name)) continue;
            // The analysis text is shared by every analysis.
            const key = storageKey.startsWith("analysis.") && name === "text" ? STORAGE_PREFIX + ANALYSIS_TEXT_KEY : prefix + name;
            localStorage.setItem(key, JSON.stringify(value));
        }
    } catch {
        // Broken link: open the page without it.
    }
    return cleaned;
}

/** Applies a share link in the current address, tidying the address afterwards. */
export function applyShareLinkFromLocation(): boolean {
    const cleaned = applyShareLink(window.location.hash);
    if (cleaned === null) return false;
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}${cleaned}`);
    return true;
}
