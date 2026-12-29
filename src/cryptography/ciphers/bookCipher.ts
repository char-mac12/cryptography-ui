// A Beale-style book cipher: each letter becomes the number of a word in a
// shared text that starts with that letter. Cycling through the possible
// words means repeated letters get different numbers, which hides letter
// frequencies (a homophonic cipher).

export interface BookCipherResult {
    output: string;
    /** Letters with no word in the key text starting with them. */
    missingLetters: string[];
}

/** The words of the key text, numbered from 1. */
export function keyTextWords(keyText: string): string[] {
    return keyText.match(/[A-Za-z][A-Za-z'’-]*/g) ?? [];
}

export function encryptBookCipher(text: string, keyText: string): BookCipherResult {
    const words = keyTextWords(keyText);
    const positions = new Map<string, number[]>();

    words.forEach((word, index) => {
        const first = word[0].toUpperCase();
        positions.set(first, [...(positions.get(first) ?? []), index + 1]);
    });

    const used = new Map<string, number>();
    const missing = new Set<string>();
    const numbers: string[] = [];

    for (const char of text.toUpperCase()) {
        if (!/[A-Z]/.test(char)) continue;

        const options = positions.get(char);
        if (!options) {
            missing.add(char);
            numbers.push("?");
            continue;
        }

        const count = used.get(char) ?? 0;
        numbers.push(String(options[count % options.length]));
        used.set(char, count + 1);
    }

    return { output: numbers.join(" "), missingLetters: [...missing].sort() };
}

/** Numbers -> the first letter of each numbered word; unknown numbers become "?". */
export function decryptBookCipher(numbers: string, keyText: string): string {
    const words = keyTextWords(keyText);

    return numbers
        .split(/[\s,]+/)
        .filter(Boolean)
        .map(token => {
            const word = /^\d+$/.test(token) ? words[Number(token) - 1] : undefined;
            return word ? word[0].toUpperCase() : "?";
        })
        .join("");
}

/** Opening of the US Declaration of Independence: the key to Beale cipher no. 2. */
export const DECLARATION_OF_INDEPENDENCE =
    "When in the course of human events, it becomes necessary for one people to dissolve the political bands " +
    "which have connected them with another, and to assume among the powers of the earth, the separate and equal " +
    "station to which the Laws of Nature and of Nature's God entitle them, a decent respect to the opinions of " +
    "mankind requires that they should declare the causes which impel them to the separation. We hold these " +
    "truths to be self-evident, that all men are created equal, that they are endowed by their Creator with " +
    "certain unalienable Rights, that among these are Life, Liberty and the pursuit of Happiness. That to secure " +
    "these rights, Governments are instituted among Men, deriving their just powers from the consent of the " +
    "governed, That whenever any Form of Government becomes destructive of these ends, it is the Right of the " +
    "People to alter or to abolish it, and to institute new Government, laying its foundation on such principles " +
    "and organizing its powers in such form, as to them shall seem most likely to effect their Safety and " +
    "Happiness. Prudence, indeed, will dictate that Governments long established should not be changed for light " +
    "and transient causes; and accordingly all experience hath shewn, that mankind are more disposed to suffer, " +
    "while evils are sufferable, than to right themselves by abolishing the forms to which they are accustomed.";
