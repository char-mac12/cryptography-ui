import { morseAlphabet } from '../../../../../../../../../cryptography/encodings/morseCode';

export const WIDTH = 640
const LEVEL_HEIGHT = 62
export const TOP = 28
export const MAX_DEPTH = 4

export type TreeNode = { letter: string; code: string; depth: number; x: number; y: number };

/** Position of the node reached by following a code: dot goes left, dash goes right. */
export function place(code: string) {
    let left = 0
    let right = WIDTH
    for (const symbol of code) {
        const middle = (left + right) / 2
        if (symbol === '.') right = middle
        else left = middle
    }
    return { x: (left + right) / 2, y: TOP + code.length * LEVEL_HEIGHT }
}

/** The letters of the alphabet laid out as the binary Morse tree. */
export function treeNodes(): TreeNode[] {
    return Object.entries(morseAlphabet)
        .filter(([letter, code]) => /^[A-Z]$/.test(letter) && code.length <= MAX_DEPTH)
        .map(([letter, code]) => ({ letter, code, depth: code.length, ...place(code) }))
}

export const NODES = treeNodes()
export const HEIGHT = TOP + MAX_DEPTH * LEVEL_HEIGHT + 28

