// SHA-256 with the browser's Web Crypto API.

export async function sha256Hex(text: string): Promise<string> {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

/** How many bits differ between two hex strings of the same length. */
export function bitDifference(hexA: string, hexB: string): number {
    let count = 0;
    for (let i = 0; i < Math.min(hexA.length, hexB.length); i++) {
        let x = parseInt(hexA[i], 16) ^ parseInt(hexB[i], 16);
        while (x) {
            count += x & 1;
            x >>= 1;
        }
    }
    return count;
}
