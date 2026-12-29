// URL (percent) encoding: characters that aren't safe in a web address are
// written as % and two hex digits for each of their UTF-8 bytes.

/** Letters, digits and - _ . ~ never need encoding. */
const UNRESERVED = /^[A-Za-z0-9\-_.~]$/;

export function textToUrlEncoding(text: string): string {
    return encodeURIComponent(text).replace(/[!'()*]/g, char => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);
}

/** Decodes percent-encoding (and + as a space, as in web forms), or returns null if it's malformed. */
export function urlEncodingToText(encoded: string): string | null {
    try {
        return decodeURIComponent(encoded.replace(/\+/g, " "));
    } catch {
        return null;
    }
}

export interface UrlEncodedCharacter {
    char: string;
    /** The character's UTF-8 bytes. */
    bytes: number[];
    encoded: string;
    /** Whether it's left as it is. */
    safe: boolean;
}

export function urlEncodingBreakdown(text: string): UrlEncodedCharacter[] {
    return Array.from(text).map(char => ({
        char,
        bytes: Array.from(new TextEncoder().encode(char)),
        encoded: textToUrlEncoding(char),
        safe: UNRESERVED.test(char),
    }));
}
