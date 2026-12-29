// Running key cipher: a Vigenère cipher whose key is a long passage of text,
// such as a page of an agreed book, so the key never repeats. Kasiski and
// Friedman find nothing, but key and message are both English, which is
// how it is broken.

import { ALPHABET_SIZE, LETTERS } from "../utils/alphabet";
import { normaliseText } from "../utils/textNormaliser";
import { DECLARATION_OF_INDEPENDENCE } from "./bookCipher";

export interface RunningKeyPassage {
    id: string;
    title: string;
    text: string;
}

/** Public-domain openings to use as keys. */
export const RUNNING_KEY_PASSAGES: RunningKeyPassage[] = [
    {
        id: "two-cities",
        title: "A Tale of Two Cities (Dickens, 1859)",
        text: "It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness, it was the epoch of belief, it was the epoch of incredulity, it was the season of Light, it was the season of Darkness, it was the spring of hope, it was the winter of despair, we had everything before us, we had nothing before us, we were all going direct to Heaven, we were all going direct the other way.",
    },
    {
        id: "pride-and-prejudice",
        title: "Pride and Prejudice (Austen, 1813)",
        text: "It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife. However little known the feelings or views of such a man may be on his first entering a neighbourhood, this truth is so well fixed in the minds of the surrounding families, that he is considered the rightful property of some one or other of their daughters.",
    },
    {
        id: "moby-dick",
        title: "Moby-Dick (Melville, 1851)",
        text: "Call me Ishmael. Some years ago, never mind how long precisely, having little or no money in my purse, and nothing particular to interest me on shore, I thought I would sail about a little and see the watery part of the world. It is a way I have of driving off the spleen and regulating the circulation.",
    },
    { id: "declaration", title: "Declaration of Independence (1776)", text: DECLARATION_OF_INDEPENDENCE },
];

/** The key letters, starting `offset` letters into the passage. */
export function runningKeyStream(keyText: string, offset = 0): string {
    return normaliseText(keyText).slice(Math.max(0, offset));
}

function shiftLetters(text: string, keyText: string, offset: number, direction: 1 | -1): string {
    const stream = runningKeyStream(keyText, offset);
    let i = 0;
    return text.toUpperCase().replace(/[A-Z]/g, char => {
        // Letters past the end of the key are left as they are.
        if (i >= stream.length) return char;
        const shift = LETTERS.indexOf(stream[i++]);
        return LETTERS[(LETTERS.indexOf(char) + direction * shift + ALPHABET_SIZE) % ALPHABET_SIZE];
    });
}

export function encryptRunningKey(text: string, keyText: string, offset = 0): string {
    return shiftLetters(text, keyText, offset, 1);
}

export function decryptRunningKey(text: string, keyText: string, offset = 0): string {
    return shiftLetters(text, keyText, offset, -1);
}
