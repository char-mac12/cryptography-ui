import { decryptCaesar, encryptCaesar } from "../cryptography/ciphers/caesar";
import { atbash } from "../cryptography/ciphers/atbash";
import { decryptAffine, encryptAffine } from "../cryptography/ciphers/affine";
import { decryptRailFence, encryptRailFence } from "../cryptography/ciphers/railFence";
import { decryptSubstitution, encryptSubstitution, keywordAlphabet } from "../cryptography/ciphers/substitution";
import { decryptVigenere, encryptVigenere } from "../cryptography/ciphers/vigenere";
import { decryptColumnar, encryptColumnar } from "../cryptography/ciphers/columnarTransposition";
import { decryptPlayfair, encryptPlayfair } from "../cryptography/ciphers/playfair";

export type PuzzleDifficulty = "Beginner" | "Intermediate" | "Advanced";

export interface PuzzleLink {
    label: string;
    /** "workshop/<tool id>", "analysis/<analysis id>" or "detector". */
    to: string;
}

export interface Puzzle {
    id: string;
    title: string;
    difficulty: PuzzleDifficulty;
    ciphertext: string;
    /** The plaintext, used to check guesses. */
    answer: string;
    /** Revealed one at a time, from a nudge to nearly the answer. */
    hints: string[];
    links: PuzzleLink[];
    /** How it was made, shown once solved. */
    method: string;
    /** Decrypts the ciphertext with the real key (used by tests). */
    solve: () => string;
}

type PuzzleSpec = Omit<Puzzle, "ciphertext" | "solve"> & {
    encrypt: (text: string) => string;
    decrypt: (text: string) => string;
};

function make({ encrypt, decrypt, ...spec }: PuzzleSpec): Puzzle {
    const ciphertext = encrypt(spec.answer);
    return { ...spec, ciphertext, solve: () => decrypt(ciphertext) };
}

const FREQUENCY = { label: "Frequency analysis", to: "analysis/frequency-analysis" };
const DETECTOR = { label: "Cipher detector", to: "detector" };

const substitutionKey = keywordAlphabet("SMUGGLER");

export const PUZZLES: Puzzle[] = [
    make({
        id: "first-steps",
        title: "First Steps",
        difficulty: "Beginner",
        answer: "MEET ME BY THE OLD OAK TREE AT NOON AND BRING THE MAP",
        hints: [
            "Each letter has been swapped for another, always the same way.",
            "Julius Caesar is said to have used this exact shift.",
            "Every letter has moved three places along the alphabet.",
        ],
        links: [{ label: "Caesar cipher", to: "workshop/caesar" }],
        method: "Caesar cipher, shift 3.",
        encrypt: text => encryptCaesar(text, 3),
        decrypt: text => decryptCaesar(text, 3),
    }),
    make({
        id: "mirror-image",
        title: "Mirror Image",
        difficulty: "Beginner",
        answer: "THE ANCIENT SCRIBES SIMPLY TURNED THEIR ALPHABET BACK TO FRONT",
        hints: [
            "There's no key to find: the method is the secret.",
            "Look at the common short word GSV. In English it's almost certainly THE.",
            "A became Z, B became Y, and so on. It's the Atbash cipher.",
        ],
        links: [{ label: "Atbash cipher", to: "workshop/atbash" }, DETECTOR],
        method: "Atbash: the alphabet reversed.",
        encrypt: atbash,
        decrypt: atbash,
    }),
    make({
        id: "try-them-all",
        title: "Try Them All",
        difficulty: "Beginner",
        answer: "THERE ARE ONLY TWENTY FIVE POSSIBLE KEYS SO A PATIENT CODEBREAKER CAN SIMPLY TRY EVERY ONE",
        hints: [
            "It's a shift cipher, but not by three this time.",
            "There are only 25 possible shifts. The Caesar tool can show them all at once.",
            "The most common ciphertext letter, V, probably stands for E.",
            "The shift is 17.",
        ],
        links: [{ label: "Caesar cipher", to: "workshop/caesar" }, FREQUENCY],
        method: "Caesar cipher, shift 17.",
        encrypt: text => encryptCaesar(text, 17),
        decrypt: text => decryptCaesar(text, 17),
    }),
    make({
        id: "zigzag",
        title: "Zigzag",
        difficulty: "Beginner",
        answer: "TRANSPOSITION KEEPS EVERY LETTER BUT MOVES THEM ALL AROUND",
        hints: [
            "The letter frequencies look just like normal English. What does that tell you?",
            "Nothing has been substituted: the letters have only been rearranged.",
            "The message was written in a zigzag over a few rows, then read row by row.",
            "Rail fence cipher with 3 rails.",
        ],
        links: [{ label: "Rail fence cipher", to: "workshop/rail-fence" }, FREQUENCY, DETECTOR],
        method: "Rail fence cipher, 3 rails (spaces removed).",
        encrypt: text => encryptRailFence(text, 3),
        decrypt: text => decryptRailFence(text, 3),
    }),
    make({
        id: "two-numbers",
        title: "Two Numbers",
        difficulty: "Intermediate",
        answer: "TWO NUMBERS MAKE THE KEY BUT ONLY TWELVE CHOICES WORK FOR THE FIRST ONE",
        hints: [
            "It's a simple substitution, but the letters aren't just shifted: neighbours in the alphabet land far apart.",
            "Each letter x becomes (a × x + b) mod 26. That's the affine cipher.",
            "If E (4) became C (2) and T (19) became Z (25), you can solve for a and b.",
            "a = 5, b = 8.",
        ],
        links: [{ label: "Affine cipher", to: "workshop/affine" }, FREQUENCY],
        method: "Affine cipher, a = 5, b = 8.",
        encrypt: text => encryptAffine(text, 5, 8),
        decrypt: text => decryptAffine(text, 5, 8),
    }),
    make({
        id: "smugglers-note",
        title: "The Smuggler's Note",
        difficulty: "Intermediate",
        answer: "THE CARGO WILL COME ASHORE AT THE NORTHERN COVE ON THE FIRST DARK NIGHT AFTER THE FULL MOON. KEEP THE LANTERNS COVERED UNTIL YOU HEAR THREE SHORT WHISTLES, THEN SIGNAL TWICE FROM THE CLIFF PATH. TRUST NOBODY FROM THE VILLAGE, AND BURN THIS LETTER AS SOON AS YOU HAVE READ IT.",
        hints: [
            "Any letter could stand for any other: there are too many keys to try them all.",
            "Count the letters. The commonest in English are E, T, A, O, I and N.",
            "Look for a three-letter word that keeps appearing: it's probably THE.",
            "The key alphabet starts with a keyword: SMUGLER (the second G dropped), then the rest of the alphabet.",
        ],
        links: [FREQUENCY, { label: "Substitution cipher", to: "workshop/substitution" }],
        method: "Keyword substitution with the keyword SMUGGLER.",
        encrypt: text => encryptSubstitution(text, substitutionKey),
        decrypt: text => decryptSubstitution(text, substitutionKey),
    }),
    make({
        id: "garden-gate",
        title: "The Garden Gate",
        difficulty: "Intermediate",
        answer: "THE GARDEN GATE WILL BE LEFT OPEN AFTER MIDNIGHT ON FRIDAY SO COME QUIETLY",
        hints: [
            "The letter counts look like ordinary English, so it's a transposition.",
            "It's not a zigzag this time: the letters were written in rows under a keyword and read out column by column.",
            "The keyword has six letters.",
            "The keyword is GARDEN.",
        ],
        links: [{ label: "Columnar transposition", to: "workshop/columnar-transposition" }, FREQUENCY],
        method: "Columnar transposition with the keyword GARDEN.",
        encrypt: text => encryptColumnar(text, "GARDEN"),
        decrypt: text => decryptColumnar(text, "GARDEN"),
    }),
    make({
        id: "many-alphabets",
        title: "Many Alphabets",
        difficulty: "Advanced",
        answer: "FOR THREE HUNDRED YEARS THIS CIPHER WAS CALLED UNBREAKABLE BECAUSE EACH LETTER OF THE KEYWORD USES A DIFFERENT SHIFT, WHICH FLATTENS THE LETTER FREQUENCIES. BUT THE KEYWORD REPEATS, AND WHEN THE SAME WORDS LINE UP WITH THE SAME PART OF THE KEY THEY PRODUCE THE SAME CIPHERTEXT, WHICH GIVES AWAY THE LENGTH OF THE KEY.",
        hints: [
            "The letter frequencies are much flatter than English: several alphabets are in use.",
            "Find the key length first. The index of coincidence or Kasiski examination will help.",
            "The key is 6 letters long. Split the text into 6 columns and solve each as a Caesar shift.",
            "The keyword is CIPHER.",
        ],
        links: [
            { label: "Kasiski examination", to: "analysis/kasiski-examination" },
            { label: "Index of coincidence", to: "analysis/index-of-coincidence" },
            { label: "Vigenère cipher", to: "workshop/vigenere" },
        ],
        method: "Vigenère cipher with the keyword CIPHER.",
        encrypt: text => encryptVigenere(text, "CIPHER"),
        decrypt: text => decryptVigenere(text, "CIPHER"),
    }),
    make({
        id: "pairs",
        title: "Pairs",
        difficulty: "Advanced",
        answer: "HIDE THE GOLD IN THE TREE STUMP BEHIND THE CHAPEL",
        hints: [
            "The ciphertext has an even number of letters and never shows a doubled letter inside a pair.",
            "Letters are encrypted two at a time using a 5×5 keyed square.",
            "It's a Playfair cipher. The keyword is a word for a kingdom ruled by one person.",
            "The keyword is MONARCHY.",
        ],
        links: [{ label: "Playfair cipher", to: "workshop/playfair" }, { label: "N-gram analysis", to: "analysis/n-gram-analysis" }],
        method: "Playfair cipher with the keyword MONARCHY.",
        encrypt: text => encryptPlayfair(text, "MONARCHY"),
        decrypt: text => decryptPlayfair(text, "MONARCHY"),
    }),
];

/** Letters only, upper case, with J read as I (Playfair merges them) and X padding ignored at the end. */
function normaliseAnswer(text: string): string {
    return text.toUpperCase().replace(/[^A-Z]/g, "").replace(/J/g, "I");
}

/**
 * True if the guess spells the answer, ignoring spaces, punctuation and case.
 * Playfair's padding X letters are allowed in the guess too.
 */
export function checkAnswer(puzzle: Puzzle, guess: string): boolean {
    const answer = normaliseAnswer(puzzle.answer);
    const attempt = normaliseAnswer(guess);
    if (!attempt) return false;
    if (attempt === answer) return true;
    // Accept the answer with Playfair's filler Xs left in.
    return attempt.replace(/X/g, "") === answer.replace(/X/g, "") && attempt.length - answer.length <= answer.length / 4;
}

// --- The daily puzzle -------------------------------------------------------

const DAILY_MESSAGES = [
    "A CODE REPLACES WHOLE WORDS WHILE A CIPHER WORKS ON SINGLE LETTERS",
    "THE BEST KEY IN THE WORLD IS USELESS IF YOU WRITE IT ON THE BACK OF THE MESSAGE",
    "EVERY LANGUAGE LEAVES FINGERPRINTS IN THE WAY ITS LETTERS ARE USED",
    "PATIENCE AND A PENCIL HAVE BROKEN MORE CIPHERS THAN ANY MACHINE",
    "SEND REINFORCEMENTS WE ARE GOING TO ADVANCE AT FIRST LIGHT",
    "THE LIGHTHOUSE KEEPER KNOWS WHERE THE TREASURE IS BURIED",
    "NEVER USE THE SAME ONE TIME PAD TWICE NO MATTER HOW TEMPTING",
    "A GOOD CIPHER HIDES THE MESSAGE BUT A GREAT ONE HIDES THAT THERE IS A MESSAGE AT ALL",
    "THE QUEEN OF SCOTS TRUSTED HER CIPHER AND IT COST HER EVERYTHING",
    "MEET AT THE STATION CLOCK AND CARRY A RED UMBRELLA",
    "LETTER FREQUENCIES ARE THE CODEBREAKER'S OLDEST FRIEND",
    "WHAT ONE PERSON CAN INVENT ANOTHER CAN DISCOVER",
    "THE PASSWORD FOR TONIGHT IS SILVER FOX",
    "THE MAP IS HIDDEN INSIDE THE SECOND VOLUME ON THE TOP SHELF",
];

const DAILY_KEYWORDS = ["LEMON", "ORBIT", "CASTLE", "RIVER", "SPHINX", "MAPLE", "QUILL", "HARBOUR"];

/** A small deterministic random number generator (mulberry32). */
function random(seed: number) {
    return () => {
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function dateKey(date: Date): string {
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function dailyFor(key: string): Puzzle {
    const [year, month, day] = key.split("-").map(Number);
    const dayNumber = Math.round(Date.UTC(year, month - 1, day) / 86_400_000);
    const next = random(dayNumber * 7919);
    // Cycle through the messages so consecutive days never repeat one.
    const answer = DAILY_MESSAGES[(dayNumber * 5) % DAILY_MESSAGES.length];
    const kind = Math.floor(next() * 4);
    const base = { id: `daily-${key}`, title: `Daily Puzzle, ${key}`, answer };

    if (kind === 0) {
        const shift = 1 + Math.floor(next() * 25);
        return make({
            ...base,
            difficulty: "Beginner",
            hints: ["Each letter has been replaced by another, always the same way.", "It's a shift cipher: try all 25 shifts.", `The shift is ${shift}.`],
            links: [{ label: "Caesar cipher", to: "workshop/caesar" }, FREQUENCY],
            method: `Caesar cipher, shift ${shift}.`,
            encrypt: text => encryptCaesar(text, shift),
            decrypt: text => decryptCaesar(text, shift),
        });
    }
    if (kind === 1) {
        return make({
            ...base,
            difficulty: "Beginner",
            hints: ["There's no key: only the method is secret.", "Look at the first and last letters of the alphabet.", "It's Atbash: the alphabet reversed."],
            links: [{ label: "Atbash cipher", to: "workshop/atbash" }, DETECTOR],
            method: "Atbash: the alphabet reversed.",
            encrypt: atbash,
            decrypt: atbash,
        });
    }
    if (kind === 2) {
        const rails = 2 + Math.floor(next() * 3);
        return make({
            ...base,
            difficulty: "Intermediate",
            hints: ["The letters look like ordinary English, only in the wrong order.", "It was written in a zigzag and read off row by row.", `Rail fence cipher with ${rails} rails.`],
            links: [{ label: "Rail fence cipher", to: "workshop/rail-fence" }, DETECTOR],
            method: `Rail fence cipher, ${rails} rails.`,
            encrypt: text => encryptRailFence(text, rails),
            decrypt: text => decryptRailFence(text, rails),
        });
    }
    const keyword = DAILY_KEYWORDS[Math.floor(next() * DAILY_KEYWORDS.length)];
    return make({
        ...base,
        difficulty: "Advanced",
        hints: [
            "The letter frequencies are flatter than English: more than one alphabet is in use.",
            `It's a Vigenère cipher. The keyword has ${keyword.length} letters.`,
            `The keyword starts with ${keyword[0]} and ends with ${keyword[keyword.length - 1]}.`,
            `The keyword is ${keyword}.`,
        ],
        links: [{ label: "Vigenère cipher", to: "workshop/vigenere" }, { label: "Index of coincidence", to: "analysis/index-of-coincidence" }],
        method: `Vigenère cipher with the keyword ${keyword}.`,
        encrypt: text => encryptVigenere(text, keyword),
        decrypt: text => decryptVigenere(text, keyword),
    });
}

export function dailyPuzzle(date = new Date()): Puzzle {
    return dailyFor(dateKey(date));
}

export function findPuzzle(id: string): Puzzle | undefined {
    const daily = /^daily-(\d{4})-(\d{2})-(\d{2})$/.exec(id);
    if (daily) {
        const [, year, month, day] = daily.map(Number);
        const date = new Date(year, month - 1, day);
        return date.getMonth() === month - 1 ? dailyFor(dateKey(date)) : undefined;
    }
    return PUZZLES.find(puzzle => puzzle.id === id);
}
