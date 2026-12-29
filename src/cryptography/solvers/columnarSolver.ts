import { quadgramScoreTable } from "../analysis/quadgrams";
import { normaliseText } from "../utils/textNormaliser";

export interface ColumnarSolution {
    /** Number of columns (the keyword length). */
    columns: number;
    /** Entry i is the column read i-th, as in columnOrder(). */
    order: number[];
    /** A keyword giving that order, e.g. "CADB", for the Columnar tool. */
    keyword: string;
    plaintext: string;
    /** Average quadgram log10 probability of the plaintext. */
    score: number;
}

export interface ColumnarSolveResult extends ColumnarSolution {
    /** The best order found for each keyword length tried, shortest first. */
    byLength: ColumnarSolution[];
}

export interface ColumnarSolveOptions {
    /** Longest keyword to try. */
    maxColumns?: number;
    seed?: number;
}

/** Up to this many columns, every order is tried; above it, hill climbing. */
const BRUTE_FORCE_MAX = 8;
/** Hill climbs per keyword length above BRUTE_FORCE_MAX. */
const CLIMBS = 80;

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

/** A keyword whose letters sort into the given reading order. */
export function keywordForOrder(order: number[]): string {
    const letters = new Array<string>(order.length);
    order.forEach((column, rank) => { letters[column] = String.fromCharCode(65 + rank); });
    return letters.join("");
}

/**
 * Breaks a columnar transposition (irregular grid, no padding, as in the
 * Columnar tool). For each keyword length it finds the column order whose
 * decryption scores most like English by quadgrams: by trying every order
 * for short keywords, and by hill climbing (swapping and moving columns)
 * for longer ones.
 */
export function solveColumnar(ciphertext: string, options: ColumnarSolveOptions = {}): ColumnarSolveResult {
    const { seed = 1 } = options;
    const table = quadgramScoreTable();
    const text = normaliseText(ciphertext);
    const codes = Array.from(text, char => char.charCodeAt(0) - 65);
    const length = codes.length;
    const maxColumns = Math.min(options.maxColumns ?? 12, Math.floor(length / 2));
    const next = random(seed);

    const plainIndex = new Int32Array(length);

    // Where each plaintext letter sits in the ciphertext for this order.
    const mapOrder = (order: number[]) => {
        const columns = order.length;
        const fullRows = Math.floor(length / columns);
        const extra = length % columns;
        let position = 0;
        for (const column of order) {
            const columnLength = fullRows + (column < extra ? 1 : 0);
            for (let row = 0; row < columnLength; row++) {
                plainIndex[row * columns + column] = position + row;
            }
            position += columnLength;
        }
    };

    const score = (order: number[]) => {
        mapOrder(order);
        let total = 0;
        let a = codes[plainIndex[0]], b = codes[plainIndex[1]], c = codes[plainIndex[2]];
        for (let i = 3; i < length; i++) {
            const d = codes[plainIndex[i]];
            total += table[((a * 26 + b) * 26 + c) * 26 + d];
            a = b; b = c; c = d;
        }
        return total;
    };

    let best: { order: number[]; score: number } = { order: [0, 1], score: -Infinity };
    const bestByLength = new Map<number, { order: number[]; score: number }>();

    const consider = (order: number[], value: number) => {
        // Normalise so different key lengths compare fairly (same text length, so total is fine).
        if (value > best.score) best = { order: [...order], score: value };
        const current = bestByLength.get(order.length);
        if (!current || value > current.score) bestByLength.set(order.length, { order: [...order], score: value });
    };

    const permute = (order: number[], k: number) => {
        if (k === order.length) {
            consider(order, score(order));
            return;
        }
        for (let i = k; i < order.length; i++) {
            [order[k], order[i]] = [order[i], order[k]];
            permute(order, k + 1);
            [order[k], order[i]] = [order[i], order[k]];
        }
    };

    const climb = (order: number[]) => {
        let current = score(order);
        let improved = true;
        while (improved) {
            improved = false;
            const n = order.length;
            // Swap two columns.
            for (let i = 0; i < n - 1; i++) {
                for (let j = i + 1; j < n; j++) {
                    [order[i], order[j]] = [order[j], order[i]];
                    const candidate = score(order);
                    if (candidate > current) { current = candidate; improved = true; }
                    else [order[i], order[j]] = [order[j], order[i]];
                }
            }
            // Move one column elsewhere (fixes blocks that are in the right
            // order but the wrong place, which swaps struggle with).
            for (let from = 0; from < n; from++) {
                for (let to = 0; to < n; to++) {
                    if (from === to) continue;
                    const moved = [...order];
                    const [column] = moved.splice(from, 1);
                    moved.splice(to, 0, column);
                    const candidate = score(moved);
                    if (candidate > current) {
                        current = candidate;
                        order.splice(0, n, ...moved);
                        improved = true;
                    }
                }
            }
        }
        return current;
    };

    for (let columns = 2; columns <= maxColumns; columns++) {
        const identity = Array.from({ length: columns }, (_, i) => i);

        if (columns <= BRUTE_FORCE_MAX) {
            permute(identity, 0);
            continue;
        }

        let bestHere = [...identity];
        let bestHereScore = climb(bestHere);
        for (let attempt = 1; attempt < CLIMBS; attempt++) {
            const order = [...bestHere];
            if (attempt % 5 === 0) {
                for (let i = order.length - 1; i > 0; i--) {
                    const j = Math.floor(next() * (i + 1));
                    [order[i], order[j]] = [order[j], order[i]];
                }
            } else {
                for (let swaps = 0; swaps < 2 + Math.floor(next() * 3); swaps++) {
                    const i = Math.floor(next() * columns), j = Math.floor(next() * columns);
                    [order[i], order[j]] = [order[j], order[i]];
                }
            }
            const value = climb(order);
            if (value > bestHereScore) { bestHereScore = value; bestHere = order; }
        }
        consider(bestHere, bestHereScore);
    }

    const describe = (found: { order: number[]; score: number }): ColumnarSolution => {
        mapOrder(found.order);
        return {
            columns: found.order.length,
            order: found.order,
            keyword: keywordForOrder(found.order),
            plaintext: Array.from({ length }, (_, i) => text[plainIndex[i]]).join(""),
            score: length > 3 ? found.score / (length - 3) : -Infinity,
        };
    };

    const byLength = [...bestByLength.keys()].sort((a, b) => a - b).map(columns => describe(bestByLength.get(columns)!));
    return { ...describe(best), byLength };
}
