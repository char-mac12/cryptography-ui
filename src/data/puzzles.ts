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

/** One hint: what to try, with a link to the tool or analysis that does it. */
export interface PuzzleHint {
    text: string;
    link?: PuzzleLink;
}

export interface Puzzle {
    id: string;
    title: string;
    difficulty: PuzzleDifficulty;
    ciphertext: string;
    /** The plaintext, used to check guesses. */
    answer: string;
    /** Revealed one at a time: a technique to try, then the next, then the key. */
    hints: PuzzleHint[];
    links: PuzzleLink[];
    /** How it was made, shown once solved. */
    method: string;
    /** Decrypts the ciphertext with the real key (used by tests). */
    solve: () => string;
}

type PuzzleSpec = Omit<Puzzle, "ciphertext" | "solve" | "hints"> & {
    /** Hints, or a function making them from the ciphertext. */
    hints: PuzzleHint[] | ((ciphertext: string) => PuzzleHint[]);
    encrypt: (text: string) => string;
    decrypt: (text: string) => string;
};

function make({ encrypt, decrypt, hints, ...spec }: PuzzleSpec): Puzzle {
    const ciphertext = encrypt(spec.answer);
    return { ...spec, ciphertext, hints: typeof hints === "function" ? hints(ciphertext) : hints, solve: () => decrypt(ciphertext) };
}

const FREQUENCY = { label: "Frequency analysis", to: "analysis/frequency-analysis" };
const DETECTOR = { label: "Cipher detector", to: "detector" };
const IC = { label: "Index of coincidence", to: "analysis/index-of-coincidence" };
const KASISKI = { label: "Kasiski examination", to: "analysis/kasiski-examination" };
const CHI = { label: "Chi-squared", to: "analysis/chi-squared" };
const NGRAMS = { label: "N-gram analysis", to: "analysis/n-gram-analysis" };
const CAESAR = { label: "Caesar cipher", to: "workshop/caesar" };
const ATBASH = { label: "Atbash cipher", to: "workshop/atbash" };
const RAIL_FENCE = { label: "Rail fence cipher", to: "workshop/rail-fence" };
const VIGENERE = { label: "Vigenère cipher", to: "workshop/vigenere" };

/** The most common letter in a ciphertext. */
function commonest(text: string): string {
    const counts = new Map<string, number>();
    for (const char of text.replace(/[^A-Z]/g, "")) counts.set(char, (counts.get(char) ?? 0) + 1);
    return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "E";
}

const substitutionKey = keywordAlphabet("SMUGGLER");

export const PUZZLES: Puzzle[] = [
    make({
        id: "first-steps",
        title: "First Steps",
        difficulty: "Beginner",
        answer: "MEET ME BY THE OLD OAK TREE AT NOON AND BRING THE MAP",
        hints: [
            { text: "Start with the Cipher detector: it compares the letter patterns with each cipher it knows.", link: DETECTOR },
            { text: "Every letter looks shifted by the same amount. Open the Caesar tool in decrypt mode and use its brute force to see all 25 shifts at once.", link: CAESAR },
            { text: "It's Julius Caesar's own shift: 3." },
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
            { text: "Try the Cipher detector to see which ciphers fit this pattern.", link: DETECTOR },
            { text: "Frequency analysis shows English-like counts, but moved: the common letters V and G sit exactly opposite E and T in the alphabet.", link: FREQUENCY },
            { text: "A became Z, B became Y, and so on: it's Atbash, the alphabet reversed.", link: ATBASH },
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
            { text: "Run Frequency analysis: one letter, V, stands out above the rest. In English that's usually E.", link: FREQUENCY },
            { text: "If V is E, every letter moved the same distance. Use the Caesar tool's brute force to read all 25 shifts and spot the English one.", link: CAESAR },
            { text: "The shift is 17." },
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
            { text: "Check Frequency analysis: the counts look like ordinary English, so no letters were swapped, only rearranged.", link: FREQUENCY },
            { text: "The Cipher detector can tell you which kind of rearrangement fits best.", link: DETECTOR },
            { text: "Try the Rail fence tool's brute force, which reads the text with every number of rails.", link: RAIL_FENCE },
            { text: "Rail fence cipher with 3 rails." },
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
            { text: "Run Frequency analysis: C and Z are the most common letters. In English those are usually E and T.", link: FREQUENCY },
            { text: "Neighbouring letters land far apart, so it isn't a simple shift. Look at the Affine tool: each letter x becomes (a × x + b) mod 26.", link: { label: "Affine cipher", to: "workshop/affine" } },
            { text: "If E (4) became C (2) and T (19) became Z (25), then 4a + b ≡ 2 and 19a + b ≡ 25 (mod 26). Subtract one from the other to find a, then b.", link: { label: "Affine cipher", to: "workshop/affine" } },
            { text: "a = 5, b = 8." },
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
            { text: "Run Frequency analysis and compare with English: L and Q are the most common letters, so they're probably E and T.", link: FREQUENCY },
            { text: "Use N-gram analysis to find repeated words: QAL turns up again and again. With Q = T and L = E, it's THE, so A = H.", link: NGRAMS },
            { text: "Keep substituting letters you're sure of and guess words from the gaps, or let the Cipher detector's solver finish the job.", link: DETECTOR },
            { text: "The key alphabet starts with the keyword SMUGGLER (the second G dropped), then the rest of the alphabet." },
        ],
        links: [FREQUENCY, { label: "Keyword substitution", to: "workshop/keyword-substitution" }],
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
            { text: "Check Frequency analysis: the counts look like ordinary English, so it's a transposition: the letters have only moved.", link: FREQUENCY },
            { text: "It isn't a zigzag (rail fence). The Cipher detector can try columnar transposition, where letters are written in rows under a keyword and read out by column.", link: DETECTOR },
            { text: "The keyword has six letters. Try six-letter keywords in the Columnar transposition tool and look for words appearing.", link: { label: "Columnar transposition", to: "workshop/columnar-transposition" } },
            { text: "The keyword is GARDEN." },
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
            { text: "The letter counts are flatter than English. Check the Index of coincidence: well below English's 0.066 means several alphabets are in use.", link: IC },
            { text: "Find the key length with Kasiski examination: repeated sequences sit a multiple of the key length apart.", link: KASISKI },
            { text: "The key is 6 letters long. Split the text into 6 columns and use Chi-squared to find each column's Caesar shift: each shift is one key letter.", link: CHI },
            { text: "The keyword is CIPHER." },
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
            { text: "Notice: an even number of letters, no J, and no pair with a doubled letter. N-gram analysis on letter pairs will show it works two letters at a time.", link: NGRAMS },
            { text: "That's the signature of a Playfair cipher. The Cipher detector's Playfair solver can search for the key square (give it a little while).", link: DETECTOR },
            { text: "The keyword is a word for a kingdom ruled by one person. Try it in the Playfair tool.", link: { label: "Playfair cipher", to: "workshop/playfair" } },
            { text: "The keyword is MONARCHY." },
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
            hints: ciphertext => [
                { text: `Run Frequency analysis: the most common letter is ${commonest(ciphertext)}, which probably stands for E.`, link: FREQUENCY },
                { text: `If ${commonest(ciphertext)} is E, every letter moved the same distance. The Caesar tool's brute force shows all 25 shifts: find the one that reads as English.`, link: CAESAR },
                { text: `The shift is ${shift}.` },
            ],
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
            hints: [
                { text: "Try the Cipher detector: it checks the letter pattern against each cipher.", link: DETECTOR },
                { text: "Frequency analysis shows English-like counts, but each common letter sits at the opposite end of the alphabet from where it should be (E ↔ V, T ↔ G).", link: FREQUENCY },
                { text: "It's Atbash: the alphabet reversed (A ↔ Z, B ↔ Y…).", link: ATBASH },
            ],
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
            hints: [
                { text: "Check Frequency analysis: the counts look like ordinary English, so the letters were rearranged, not replaced.", link: FREQUENCY },
                { text: "Try the Rail fence tool's brute force: it reads the zigzag with every number of rails, and the right one turns into English.", link: RAIL_FENCE },
                { text: `Rail fence cipher with ${rails} rails.` },
            ],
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
            { text: "The letter counts look flatter than English. Check the Index of coincidence: a low value means more than one alphabet is in use.", link: IC },
            { text: `Estimate the key length with Kasiski examination: you're looking for ${keyword.length}.`, link: KASISKI },
            { text: `Split the text into ${keyword.length} columns and find each column's shift with Chi-squared. The keyword starts with ${keyword[0]} and ends with ${keyword[keyword.length - 1]}.`, link: CHI },
            { text: `The keyword is ${keyword}.`, link: VIGENERE },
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
