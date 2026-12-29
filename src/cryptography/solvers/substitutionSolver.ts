import { quadgramScoreTable } from "../analysis/quadgrams";
import { rankLettersByFrequency } from "../analysis/characterFrequency";

export interface SubstitutionSolution {
    /**
     * The plaintext letter for each ciphertext letter A–Z, as a 26-character
     * string. Letters that don't appear in the ciphertext are shown as "?".
     */
    key: string;
    plaintext: string;
    /** Average quadgram log10 probability of the plaintext (higher is more English). */
    score: number;
}

export interface SolveOptions {
    /**
     * Number of hill climbs; most start from the best key so far with a few
     * random swaps. Defaults to more climbs for shorter texts (each climb is
     * cheaper and short texts have more near misses), keeping the total work
     * roughly constant.
     */
    climbs?: number;
    /** Seed for the random restarts, so results are repeatable. */
    seed?: number;
}

const SAMPLE_LETTERS = 300;
const CLIMB_BUDGET = 15000; // climbs × letters

/** Small, fast, seedable random number generator (mulberry32). */
function random(seed: number) {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function shuffle(values: number[], next: () => number) {
    for (let i = values.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [values[i], values[j]] = [values[j], values[i]];
    }
}

/**
 * Breaks a simple substitution cipher by hill climbing: start from a key,
 * try swapping every pair of plaintext letters, keep any swap that makes
 * the text more English-like (by quadgram score), and repeat until no swap
 * helps. Restarting from shuffled keys avoids getting stuck on a near miss.
 */
export function solveSubstitution(ciphertext: string, options: SolveOptions = {}): SubstitutionSolution {
    const { seed = 1 } = options;
    const table = quadgramScoreTable();
    const next = random(seed);

    const allLetters: number[] = [];
    for (const char of ciphertext.toUpperCase()) {
        const code = char.charCodeAt(0) - 65;
        if (code >= 0 && code < 26) allLetters.push(code);
    }

    // A few hundred letters pin the key down; climbing on more only costs time.
    const cipher = allLetters.slice(0, SAMPLE_LETTERS);
    const present = new Set(allLetters);
    const climbs = options.climbs ?? Math.round(Math.min(300, Math.max(40, CLIMB_BUDGET / Math.max(cipher.length, 1))));
    const quadgramCount = cipher.length - 3;

    const score = (key: number[]) => {
        let total = 0;
        let a = key[cipher[0]], b = key[cipher[1]], c = key[cipher[2]];
        for (let i = 3; i < cipher.length; i++) {
            const d = key[cipher[i]];
            total += table[((a * 26 + b) * 26 + c) * 26 + d];
            a = b; b = c; c = d;
        }
        return total;
    };

    // First guess: match letters by frequency rank.
    const frequencyKey = Array.from({ length: 26 }, (_, i) => i);
    const ranked = rankLettersByFrequency(ciphertext);
    for (const { letter, englishLetter } of ranked) {
        frequencyKey[letter.charCodeAt(0) - 65] = englishLetter.charCodeAt(0) - 65;
    }
    // rankLettersByFrequency may leave gaps; make it a permutation again.
    const used = new Set<number>();
    const missing = Array.from({ length: 26 }, (_, i) => i).filter(i => !new Set(frequencyKey).has(i));
    for (let i = 0; i < 26; i++) {
        if (used.has(frequencyKey[i])) frequencyKey[i] = missing.shift()!;
        used.add(frequencyKey[i]);
    }

    let bestKey = frequencyKey;
    let bestScore = quadgramCount > 0 ? score(frequencyKey) : 0;

    const climb = (key: number[]) => {
        let current = score(key);
        let improved = true;
        while (improved) {
            improved = false;
            for (let i = 0; i < 25; i++) {
                for (let j = i + 1; j < 26; j++) {
                    // Swapping two letters that never appear changes nothing.
                    if (!present.has(i) && !present.has(j)) continue;
                    [key[i], key[j]] = [key[j], key[i]];
                    const candidate = score(key);
                    if (candidate > current) {
                        current = candidate;
                        improved = true;
                    } else {
                        [key[i], key[j]] = [key[j], key[i]];
                    }
                }
            }
        }
        return current;
    };

    if (quadgramCount > 0) {
        bestScore = climb(bestKey);

        for (let attempt = 1; attempt < climbs; attempt++) {
            // Usually nudge the best key with a few random swaps (escapes near
            // misses); sometimes start from scratch (escapes a wrong region).
            const key = [...bestKey];
            if (attempt % 5 === 0) {
                shuffle(key, next);
            } else {
                const swaps = 2 + Math.floor(next() * 4);
                for (let n = 0; n < swaps; n++) {
                    const i = Math.floor(next() * 26), j = Math.floor(next() * 26);
                    [key[i], key[j]] = [key[j], key[i]];
                }
            }

            const current = climb(key);
            if (current > bestScore) {
                bestScore = current;
                bestKey = key;
            }
        }
    }

    const keyString = bestKey
        .map((plain, cipherLetter) => present.has(cipherLetter) ? String.fromCharCode(65 + plain) : "?")
        .join("");

    const plaintext = ciphertext.replace(/[a-z]/gi, char => {
        const plain = String.fromCharCode(65 + bestKey[char.toUpperCase().charCodeAt(0) - 65]);
        return char === char.toUpperCase() ? plain : plain.toLowerCase();
    });

    return { key: keyString, plaintext, score: quadgramCount > 0 ? bestScore / quadgramCount : -Infinity };
}
