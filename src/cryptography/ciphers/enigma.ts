// Enigma I (the Wehrmacht/Luftwaffe three-rotor machine), including ring
// settings, the plugboard and the "double step" of the middle rotor.

const A = 65;

export interface RotorSpec {
    wiring: string;
    /** Letter showing in the window when this rotor pushes the next one on. */
    notch: string;
}

export const ROTORS: Record<string, RotorSpec> = {
    I: { wiring: "EKMFLGDQVZNTOWYHXUSPAIBRCJ", notch: "Q" },
    II: { wiring: "AJDKSIRUXBLHWTMCQGZNPYFVOE", notch: "E" },
    III: { wiring: "BDFHJLCPRTXVZNYEIWGAKMUSQO", notch: "V" },
    IV: { wiring: "ESOVPZJAYQUIRHXLNFTGKDCMWB", notch: "J" },
    V: { wiring: "VZBRGITYUPSDNHLXAWMJQOFECK", notch: "Z" },
};

export const REFLECTORS: Record<string, string> = {
    B: "YRUHQSLDPXNGOKMIEBFZCWVJAT",
    C: "FVPJIAOYEDRZXWGCTKUQSBNMHL",
};

export interface EnigmaSettings {
    /** Rotor names from left to right, e.g. ["I", "II", "III"]. */
    rotors: [string, string, string];
    reflector: string;
    /** Ring settings (Ringstellung) left to right, 0 = A. */
    rings: [number, number, number];
    /** Starting window letters (Grundstellung) left to right, 0 = A. */
    positions: [number, number, number];
    /** Plugboard pairs, e.g. "AB CD EF". */
    plugboard: string;
}

export const DEFAULT_ENIGMA_SETTINGS: EnigmaSettings = {
    rotors: ["I", "II", "III"],
    reflector: "B",
    rings: [0, 0, 0],
    positions: [0, 0, 0],
    plugboard: "",
};

export interface PlugboardResult {
    /** Maps each letter index to its partner (or itself). */
    wiring: number[];
    pairs: string[];
    /** Problems found in the plugboard text, in plain English. */
    errors: string[];
}

export function parsePlugboard(text: string): PlugboardResult {
    const wiring = Array.from({ length: 26 }, (_, i) => i);
    const pairs: string[] = [];
    const errors: string[] = [];

    for (const token of text.toUpperCase().split(/[\s,]+/).filter(Boolean)) {
        if (!/^[A-Z]{2}$/.test(token)) {
            errors.push(`"${token}" isn't a pair of letters`);
            continue;
        }

        const [a, b] = [token.charCodeAt(0) - A, token.charCodeAt(1) - A];

        if (a === b) {
            errors.push(`${token} connects a letter to itself`);
        } else if (wiring[a] !== a || wiring[b] !== b) {
            errors.push(`${token} reuses a letter that is already plugged`);
        } else {
            wiring[a] = b;
            wiring[b] = a;
            pairs.push(token);
        }
    }

    if (pairs.length > 13) {
        errors.push("There are only 13 possible pairs");
    }

    return { wiring, pairs, errors };
}

function mod26(n: number): number {
    return ((n % 26) + 26) % 26;
}

/** One letter's path through the machine, for showing how it works. */
export interface SignalPath {
    input: string;
    /** Window letters after the rotors stepped for this key press, left to right. */
    windows: string;
    steps: { stage: string; letter: string }[];
    output: string;
}

export interface EnigmaRun {
    output: string;
    /** Window letters after the last key press. */
    finalPositions: string;
    paths: SignalPath[];
    plugboardErrors: string[];
}

interface Rotor {
    name: string;
    forward: number[];
    backward: number[];
    notch: number;
    ring: number;
    position: number;
}

function buildRotor(name: string, ring: number, position: number): Rotor {
    const spec = ROTORS[name] ?? ROTORS.I;
    const forward = spec.wiring.split("").map(c => c.charCodeAt(0) - A);
    const backward = new Array<number>(26);
    forward.forEach((to, from) => { backward[to] = from; });

    return { name, forward, backward, notch: spec.notch.charCodeAt(0) - A, ring, position };
}

function passRotor(rotor: Rotor, signal: number, map: number[]): number {
    const shift = rotor.position - rotor.ring;
    return mod26(map[mod26(signal + shift)] - shift);
}

function letter(index: number): string {
    return String.fromCharCode(A + index);
}

/**
 * Runs text through the machine. Enigma is its own inverse: running the
 * ciphertext with the same starting settings gives back the plaintext.
 * Non-letters pass through unchanged and don't turn the rotors.
 */
export function runEnigma(text: string, settings: EnigmaSettings, maxPaths = 500): EnigmaRun {
    const [left, middle, right] = settings.rotors.map((name, i) =>
        buildRotor(name, mod26(settings.rings[i]), mod26(settings.positions[i]))
    );
    const reflector = (REFLECTORS[settings.reflector] ?? REFLECTORS.B).split("").map(c => c.charCodeAt(0) - A);
    const plugboard = parsePlugboard(settings.plugboard);
    const plug = plugboard.wiring;

    let output = "";
    const paths: SignalPath[] = [];

    for (const char of text) {
        const upper = char.toUpperCase();
        const code = upper.charCodeAt(0) - A;

        if (upper.length !== 1 || code < 0 || code > 25) {
            output += char;
            continue;
        }

        // Stepping happens before the signal passes. The middle rotor steps
        // when the right rotor is at its notch, and also steps itself (with
        // the left rotor) when it is at its own notch: the "double step".
        if (middle.position === middle.notch) {
            middle.position = mod26(middle.position + 1);
            left.position = mod26(left.position + 1);
        } else if (right.position === right.notch) {
            middle.position = mod26(middle.position + 1);
        }
        right.position = mod26(right.position + 1);

        const steps: { stage: string; letter: string }[] = [];
        let signal = plug[code];
        steps.push({ stage: "Plugboard", letter: letter(signal) });

        for (const rotor of [right, middle, left]) {
            signal = passRotor(rotor, signal, rotor.forward);
            steps.push({ stage: `Rotor ${rotor.name}`, letter: letter(signal) });
        }

        signal = reflector[signal];
        steps.push({ stage: `Reflector ${settings.reflector}`, letter: letter(signal) });

        for (const rotor of [left, middle, right]) {
            signal = passRotor(rotor, signal, rotor.backward);
            steps.push({ stage: `Rotor ${rotor.name}`, letter: letter(signal) });
        }

        signal = plug[signal];
        steps.push({ stage: "Plugboard", letter: letter(signal) });

        const out = letter(signal);
        output += char === upper ? out : out.toLowerCase();

        if (paths.length < maxPaths) {
            paths.push({
                input: upper,
                windows: [left, middle, right].map(r => letter(r.position)).join(""),
                steps,
                output: out,
            });
        }
    }

    return {
        output,
        finalPositions: [left, middle, right].map(r => letter(r.position)).join(""),
        paths,
        plugboardErrors: plugboard.errors,
    };
}

export function enigma(text: string, settings: EnigmaSettings = DEFAULT_ENIGMA_SETTINGS): string {
    return runEnigma(text, settings, 0).output;
}
