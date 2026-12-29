// Single source of truth for which catalog entries have a working tool.
// Add a tool's id here (and its component in toolRegistry.ts) once it is
// ready, and the catalog, selector and header counts pick it up automatically.
//
// Kept separate from the component registry so pages that only need to know
// what exists (catalog, header, detector) don't download every tool.
export const AVAILABLE_TOOL_IDS = [
    "caesar",
    "vigenere",
    "atbash",
    "rot13",
    "affine",
    "rail-fence",
    "playfair",
    "bacon",
    "morse",
    "polybius",
    "nato-phonetic",
    "tap-code",
    "columnar-transposition",
    "enigma",
    "ascii",
    "binary",
    "base64",
    "semaphore",
    "pigpen",
    "book-cipher",
    "autokey",
    "beaufort",
    "keyword-substitution",
    "scytale",
    "hill",
    "bifid",
    "four-square",
    "adfgvx",
    "a1z26",
    "braille",
    "base32",
    "url-encoding",
    "baudot",
    "phone-keypad",
    "running-key",
    "double-transposition",
    "straddling-checkerboard",
    "turning-grille",
    "jefferson-wheel",
] as const;

export type AvailableToolId = (typeof AVAILABLE_TOOL_IDS)[number];

const AVAILABLE = new Set<string>(AVAILABLE_TOOL_IDS);

export function isToolAvailable(id: string): id is AvailableToolId {
    return AVAILABLE.has(id);
}
