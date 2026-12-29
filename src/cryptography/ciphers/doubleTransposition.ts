// Double transposition: a columnar transposition, then another with a
// second keyword. One pass leaves columns of readable letter pairs that a
// codebreaker can line up; two passes scatter them. Agents of SOE and the
// French Resistance used it in the Second World War.

import { decryptColumnar, encryptColumnar } from "./columnarTransposition";

export function encryptDoubleTransposition(text: string, firstKey: string, secondKey: string): string {
    return encryptColumnar(encryptColumnar(text, firstKey), secondKey);
}

export function decryptDoubleTransposition(text: string, firstKey: string, secondKey: string): string {
    return decryptColumnar(decryptColumnar(text, secondKey), firstKey);
}
