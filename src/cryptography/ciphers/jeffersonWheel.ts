// Jefferson's wheel cypher (1795), reinvented by Bazeries and used by the
// US Army as the M-94: a row of discs on an axle, each with the alphabet
// in a different scrambled order. The key is the order of the discs. Turn
// them until a row spells the message, then send any other row.

import { LETTERS } from "../utils/alphabet";
import { normaliseText } from "../utils/textNormaliser";

export const DISC_COUNT = 25;

/** A small seeded random number generator, so the discs are the same every time. */
function seeded(seed: number) {
    let state = seed >>> 0;
    return () => {
        state = (state * 1664525 + 1013904223) >>> 0;
        return state / 2 ** 32;
    };
}

/** This tool's 25 discs: each a fixed scramble of the alphabet. */
export const DISCS: string[] = Array.from({ length: DISC_COUNT }, (_, i) => {
    const random = seeded(1795 + i * 7919);
    const letters = [...LETTERS];
    for (let j = letters.length - 1; j > 0; j--) {
        const k = Math.floor(random() * (j + 1));
        [letters[j], letters[k]] = [letters[k], letters[j]];
    }
    return letters.join("");
});

/** Disc numbers (1–25) from text like "3 1 2"; null unless they're distinct and in range. */
export function parseDiscOrder(text: string): number[] | null {
    const numbers = (text.match(/\d+/g) ?? []).map(Number);
    if (numbers.length === 0) return null;
    if (numbers.some(n => n < 1 || n > DISC_COUNT) || new Set(numbers).size !== numbers.length) return null;
    return numbers;
}

export const DEFAULT_DISC_ORDER = Array.from({ length: DISC_COUNT }, (_, i) => i + 1);

function shiftThroughDiscs(text: string, order: number[], offset: number): string {
    const letters = normaliseText(text);
    return [...letters].map((letter, i) => {
        const disc = DISCS[order[i % order.length] - 1];
        return disc[(disc.indexOf(letter) + offset + 26 * 4) % 26];
    }).join("");
}

/** `offset` is how many rows below the message row the ciphertext is read. */
export function encryptJefferson(text: string, order: number[], offset: number): string {
    return shiftThroughDiscs(text, order, offset);
}

export function decryptJefferson(text: string, order: number[], offset: number): string {
    return shiftThroughDiscs(text, order, -offset);
}

/** For drawing: the disc's letters starting `from` rows above `letter`. */
export function discWindow(discNumber: number, letter: string, from: number, rows: number): string[] {
    const disc = DISCS[discNumber - 1];
    const start = disc.indexOf(letter) - from;
    return Array.from({ length: rows }, (_, r) => disc[(start + r + 26 * 4) % 26]);
}
