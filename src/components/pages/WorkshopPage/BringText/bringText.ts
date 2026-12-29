import { STORAGE_PREFIX } from "../../Shared/usePersistentState";

function read(key: string): unknown {
    try {
        const raw = localStorage.getItem(STORAGE_PREFIX + key);
        return raw === null ? undefined : JSON.parse(raw);
    } catch {
        return undefined;
    }
}

/** Tools that can't take text from another tool (Pigpen draws symbols). */
const NO_TEXT = new Set(["pigpen"]);

/**
 * The ciphertext to offer when moving from one workshop tool to another:
 * the text you were decrypting in `from`, if `to` is still empty. Tools save
 * their text as "<tool id>.input" and their mode as "<tool id>.mode".
 */
export function textToBring(from: string, to: string): string | null {
    if (from === to || NO_TEXT.has(from) || NO_TEXT.has(to)) return null;
    if (read(`${from}.mode`) !== "decrypt") return null;
    const text = read(`${from}.input`);
    if (typeof text !== "string" || !text.trim()) return null;
    const existing = read(`${to}.input`);
    if (typeof existing === "string" && existing.trim()) return null;
    return text;
}
