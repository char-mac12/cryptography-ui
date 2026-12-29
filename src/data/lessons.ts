import { encryptCaesar } from "../cryptography/ciphers/caesar";
import { encryptVigenere } from "../cryptography/ciphers/vigenere";
import { encryptRailFence } from "../cryptography/ciphers/railFence";
import { getLetterFrequencies } from "../cryptography/analysis/characterFrequency";
import { kasiskiReport } from "../cryptography/analysis/kasiski";

/**
 * Learning paths: short guided lessons that walk through breaking a cipher
 * with the site's own tools. Each step explains one idea, can open a tool
 * with the step's text already in it, and asks a question to check it.
 */

export type LessonLevel = "Beginner" | "Intermediate";

/** Opens a workshop tool, an analysis or the detector, with `text` loaded if given. */
export interface LessonLink {
    label: string;
    /** "workshop/<tool id>", "analysis/<analysis id>" or "detector". */
    to: string;
    params?: Record<string, string | number>;
}

export type LessonQuestion =
    | {
        kind: "text";
        prompt: string;
        /** Accepted answers. Case, spaces and punctuation are ignored. */
        answers: string[];
        /** Shown once answered. */
        explain: string;
    }
    | {
        kind: "choice";
        prompt: string;
        choices: string[];
        /** Index into `choices`. */
        answer: number;
        explain: string;
    };

export interface LessonStep {
    id: string;
    title: string;
    /** Paragraphs. */
    body: string[];
    /** A message to work on in this step: shown, and passed to `link`. */
    text?: string;
    link?: LessonLink;
    question: LessonQuestion;
}

export interface LearningPath {
    id: string;
    title: string;
    level: LessonLevel;
    summary: string;
    steps: LessonStep[];
}

/** The most common letter in a text (ties go to the earlier letter). */
export function mostCommonLetter(text: string): string {
    const counts = getLetterFrequencies(text);
    return Object.keys(counts).sort((a, b) => counts[b] - counts[a] || a.localeCompare(b))[0] ?? "";
}

const letterIndex = (letter: string) => letter.charCodeAt(0) - 65;

// --- Your first codebreak (Caesar) ---------------------------------------

const TREASURE = encryptCaesar("THE TREASURE IS BURIED UNDER THE OLD OAK TREE BY THE RIVER", 11);

const LIGHTHOUSE_PLAIN =
    "MEET ME BY THE OLD LIGHTHOUSE WHEN THE TIDE IS LOW. BRING THE LETTERS AND THE KEY TO THE CELLAR, " +
    "AND TELL NOBODY WHERE YOU ARE GOING. IF THE GATE IS LOCKED, WAIT BESIDE THE STEPS UNTIL I SEE YOUR LIGHT.";
const LIGHTHOUSE_SHIFT = 6;
const LIGHTHOUSE = encryptCaesar(LIGHTHOUSE_PLAIN, LIGHTHOUSE_SHIFT);
const LIGHTHOUSE_TOP = mostCommonLetter(LIGHTHOUSE);

const firstCodebreak: LearningPath = {
    id: "first-codebreak",
    title: "Your first codebreak",
    level: "Beginner",
    summary: "Encrypt with a Caesar cipher, then break one three ways: trying every key, counting letters, and letting the Detector do it.",
    steps: [
        {
            id: "shift",
            title: "Shift the alphabet",
            body: [
                "Julius Caesar hid his letters by replacing every letter with the one a fixed number of places further along the alphabet. With a shift of 3, A becomes D, B becomes E, and so on, wrapping round so that X becomes A.",
                "Open the Caesar tool, choose Encrypt, set the shift to 3 and type a word to see it change.",
            ],
            link: { label: "Caesar cipher", to: "workshop/caesar" },
            question: {
                kind: "text",
                prompt: "What does HELLO become with a shift of 3?",
                answers: [encryptCaesar("HELLO", 3)],
                explain: `H moves on three places to K, E to H, L to O and O to R: ${encryptCaesar("HELLO", 3)}.`,
            },
        },
        {
            id: "brute-force",
            title: "Try every key",
            body: [
                "A Caesar cipher has only 25 useful keys, so a codebreaker can simply try them all. This is called a brute-force attack.",
                "Open this message in the Caesar tool. Underneath it, every shift is listed: look for the one that reads as English.",
            ],
            text: TREASURE,
            link: { label: "Caesar cipher", to: "workshop/caesar" },
            question: {
                kind: "text",
                prompt: "Which shift gives readable English?",
                answers: ["11"],
                explain: "Shift 11 reads THE TREASURE IS BURIED UNDER THE OLD OAK TREE BY THE RIVER. Every other shift is gibberish.",
            },
        },
        {
            id: "frequency",
            title: "Count the letters",
            body: [
                "Trying every key works for Caesar, but most ciphers have far too many keys. Codebreakers needed something cleverer: frequency analysis.",
                "In English, E is by far the most common letter, then T, A and O. A Caesar cipher moves every E to the same new letter, so the most common letter in the ciphertext is probably E in disguise.",
                "Open this longer message in Frequency analysis and look at the tallest bar.",
            ],
            text: LIGHTHOUSE,
            link: { label: "Frequency analysis", to: "analysis/frequency-analysis" },
            question: {
                kind: "text",
                prompt: "Which letter appears most often in this ciphertext?",
                answers: [LIGHTHOUSE_TOP],
                explain: `${LIGHTHOUSE_TOP} is the most common letter, so it's probably standing in for E.`,
            },
        },
        {
            id: "shift-from-frequency",
            title: "Work out the shift",
            body: [
                `If ${LIGHTHOUSE_TOP} stands for E, the shift is how far it is from E to ${LIGHTHOUSE_TOP} along the alphabet.`,
                "Count on from E, one letter at a time.",
            ],
            text: LIGHTHOUSE,
            link: { label: "Caesar cipher", to: "workshop/caesar" },
            question: {
                kind: "text",
                prompt: `How many places is it from E to ${LIGHTHOUSE_TOP}?`,
                answers: [String((letterIndex(LIGHTHOUSE_TOP) - letterIndex("E") + 26) % 26)],
                explain: `E, F, G, H, I, J, K: six places. Decrypt with a shift of ${LIGHTHOUSE_SHIFT} in the Caesar tool to read the message. You broke it without trying every key.`,
            },
        },
        {
            id: "detector",
            title: "Let the Detector do it",
            body: [
                "The Detector runs these tests for you, on every cipher in the guide at once, and ranks what it finds by how much the result looks like English.",
                "Open the same message in the Detector and see what it makes of it.",
            ],
            text: LIGHTHOUSE,
            link: { label: "Detector", to: "detector" },
            question: {
                kind: "choice",
                prompt: "Why can a computer tell when a decryption is right?",
                choices: [
                    "It knows the key in advance",
                    "The result's letter and word patterns look like English",
                    "Decrypted text is always shorter",
                ],
                answer: 1,
                explain: "It scores each attempt on how English it looks, using letter frequencies and common four-letter groups. The right key gives a much higher score than any wrong one.",
            },
        },
    ],
};

// --- Beyond one alphabet (Vigenère) ---------------------------------------

const VIGENERE_KEY = "LANTERN";
const SMUGGLERS = encryptVigenere(
    "THE CARGO WILL COME ASHORE AT THE NORTHERN COVE ON THE FIRST DARK NIGHT AFTER THE FULL MOON. KEEP THE LANTERNS " +
    "COVERED UNTIL YOU HEAR THREE SHORT WHISTLES, THEN SIGNAL TWICE FROM THE CLIFF PATH. TRUST NOBODY FROM THE VILLAGE, " +
    "AND BURN THIS LETTER AS SOON AS YOU HAVE READ IT.",
    VIGENERE_KEY,
);
/** The most repeated sequence in the message: the clearest Kasiski clue. */
const SMUGGLERS_REPEAT = kasiskiReport(SMUGGLERS).sequences[0];

const beyondOneAlphabet: LearningPath = {
    id: "beyond-one-alphabet",
    title: "Beyond one alphabet",
    level: "Intermediate",
    summary: "See why the Vigenère cipher was called unbreakable for 300 years, then break it: index of coincidence, Kasiski examination and column-by-column frequency analysis.",
    steps: [
        {
            id: "many-shifts",
            title: "A different shift for every letter",
            body: [
                "The Vigenère cipher uses a keyword. Each letter of the keyword is a Caesar shift (A is 0, B is 1, and so on), and the keyword repeats along the message, so neighbouring letters are shifted by different amounts.",
                "Open the Vigenère tool, choose Encrypt and try the keyword LEMON.",
            ],
            link: { label: "Vigenère cipher", to: "workshop/vigenere" },
            question: {
                kind: "text",
                prompt: "What does ATTACK become with the keyword LEMON?",
                answers: [encryptVigenere("ATTACK", "LEMON")],
                explain: `The two Ts come out as different letters (X and F) because they line up with different letters of the key: ${encryptVigenere("ATTACK", "LEMON")}.`,
            },
        },
        {
            id: "flat-counts",
            title: "Frequency analysis stops working",
            body: [
                "Because each E is shifted by whichever key letter it lines up with, E turns into several different letters. The tell-tale peaks of English get spread out.",
                "Open this message in Frequency analysis.",
            ],
            text: SMUGGLERS,
            link: { label: "Frequency analysis", to: "analysis/frequency-analysis" },
            question: {
                kind: "choice",
                prompt: "How do these letter counts compare with English?",
                choices: [
                    "Flatter: no letter stands out much",
                    "The same shape as English, just moved along",
                    "Exactly the same as English",
                ],
                answer: 0,
                explain: "The counts are much flatter than English. That alone tells you it isn't a simple shift or substitution.",
            },
        },
        {
            id: "ioc",
            title: "Measure it: the index of coincidence",
            body: [
                "The index of coincidence (IoC) is the chance that two letters picked at random from the text are the same. English is lumpy, so its IoC is about 0.067. Completely random letters give about 0.038.",
                "Open the message in Index of coincidence.",
            ],
            text: SMUGGLERS,
            link: { label: "Index of coincidence", to: "analysis/index-of-coincidence" },
            question: {
                kind: "choice",
                prompt: "Is this text's IoC closer to English or to random letters?",
                choices: ["Closer to English (0.067)", "Closer to random letters (0.038)"],
                answer: 1,
                explain: "It's well below English, which means several alphabets are mixed together: a polyalphabetic cipher like Vigenère.",
            },
        },
        {
            id: "key-length",
            title: "Find the key length",
            body: [
                "The weakness is that the keyword repeats. When the same word lines up with the same part of the key twice, it encrypts to the same letters both times, so the distance between the two is a whole number of keywords. This is Kasiski examination, published in 1863.",
                `Open the message in Kasiski examination. The sequence ${SMUGGLERS_REPEAT.sequence} turns up ${SMUGGLERS_REPEAT.positions.length} times, ${SMUGGLERS_REPEAT.distances[0]} letters apart.`,
            ],
            text: SMUGGLERS,
            link: { label: "Kasiski examination", to: "analysis/kasiski-examination" },
            question: {
                kind: "choice",
                prompt: `The repeats are ${SMUGGLERS_REPEAT.distances[0]} letters apart. Which of these key lengths fits?`,
                choices: ["5", String(VIGENERE_KEY.length), "8"],
                answer: 1,
                explain: `${SMUGGLERS_REPEAT.distances[0]} = ${VIGENERE_KEY.length} × ${SMUGGLERS_REPEAT.distances[0] / VIGENERE_KEY.length}, and it doesn't divide by 5 or 8. Short texts also have repeats by pure chance, so Kasiski gives you candidates; the index of coincidence of each column, in the next step, confirms which one is right.`,
            },
        },
        {
            id: "crack",
            title: "Solve each column",
            body: [
                `With a key length of ${VIGENERE_KEY.length}, every ${VIGENERE_KEY.length}th letter was shifted by the same key letter. Split the text into ${VIGENERE_KEY.length} columns and each one is just a Caesar cipher, which frequency analysis can break.`,
                "Open the message in the Vigenère tool and scroll to Crack it. Its first chart checks each key length by the index of coincidence of the columns, and the tallest bar should match your answer.",
            ],
            text: SMUGGLERS,
            link: { label: "Vigenère cipher", to: "workshop/vigenere" },
            question: {
                kind: "text",
                prompt: "What's the keyword?",
                answers: [VIGENERE_KEY],
                explain: `The keyword is ${VIGENERE_KEY}. Press "Use key" to read the smugglers' message.`,
            },
        },
    ],
};

// --- Shuffled, not substituted (transposition) ----------------------------

const ZIGZAG = encryptRailFence("WE ARE DISCOVERED", 3);
const RAIL_COUNT = 4;
const FERRY = encryptRailFence(
    "THE FERRY LEAVES AT DAWN FROM THE WEST PIER. BRING THE MAPS AND THE COMPASS AND WAIT FOR MY SIGNAL BEFORE YOU BOARD.",
    RAIL_COUNT,
);

const shuffledLetters: LearningPath = {
    id: "shuffled-letters",
    title: "Shuffled, not substituted",
    level: "Beginner",
    summary: "Transposition ciphers keep every letter but move them around. Learn to spot one from its letter counts and break a rail fence.",
    steps: [
        {
            id: "zigzag",
            title: "Write it in a zigzag",
            body: [
                "Every cipher so far replaced letters with other letters. A transposition cipher keeps the letters and changes their order instead.",
                "The rail fence cipher writes the message in a zigzag down and up across a number of rails, then reads each rail from left to right. Open the Rail fence tool, choose Encrypt, set 3 rails and type WE ARE DISCOVERED to watch the zigzag.",
            ],
            link: { label: "Rail fence", to: "workshop/rail-fence" },
            question: {
                kind: "text",
                prompt: "What are the first five letters of the ciphertext?",
                answers: [ZIGZAG.slice(0, 5)],
                explain: `The top rail (W, E, C, R) is read first, then the middle rail, then the bottom: ${ZIGZAG}.`,
            },
        },
        {
            id: "same-letters",
            title: "The letters give it away",
            body: [
                "Since a transposition only moves letters, the ciphertext has exactly the same letters as the message. Here's one: open it in Frequency analysis.",
            ],
            text: FERRY,
            link: { label: "Frequency analysis", to: "analysis/frequency-analysis" },
            question: {
                kind: "choice",
                prompt: "How do these letter counts compare with English?",
                choices: [
                    "They match English: E, T and A are still the most common",
                    "They're the English shape, moved along",
                    "They're flat: no letter stands out",
                ],
                answer: 0,
                explain: "The counts match English, but the text is unreadable. English letters in the wrong order means a transposition cipher.",
            },
        },
        {
            id: "rails",
            title: "Break the rail fence",
            body: [
                "A rail fence has very few keys, just the number of rails, so trying them all is quick.",
                "Open the message in the Rail fence tool. Underneath, every number of rails is tried for you.",
            ],
            text: FERRY,
            link: { label: "Rail fence", to: "workshop/rail-fence" },
            question: {
                kind: "text",
                prompt: "How many rails were used?",
                answers: [String(RAIL_COUNT)],
                explain: `${RAIL_COUNT} rails gives THE FERRY LEAVES AT DAWN FROM THE WEST PIER…`,
            },
        },
        {
            id: "spot-it",
            title: "Spot the type",
            body: [
                "You've now seen the three shapes letter counts can take, and each one points to a different kind of cipher.",
            ],
            question: {
                kind: "choice",
                prompt: "Letter counts with English's shape, but shifted along, mean…",
                choices: ["A transposition cipher", "A Caesar (shift) cipher", "A Vigenère cipher"],
                answer: 1,
                explain: "Right. English's shape in place means transposition, the same shape moved along means a shift, and flattened counts mean several alphabets, like Vigenère. That's the first thing the Detector checks too.",
            },
        },
    ],
};

export const LEARNING_PATHS: LearningPath[] = [firstCodebreak, shuffledLetters, beyondOneAlphabet];

export function findLearningPath(id: string): LearningPath | undefined {
    return LEARNING_PATHS.find(path => path.id === id);
}

function normalise(text: string): string {
    return text.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function checkTextAnswer(question: Extract<LessonQuestion, { kind: "text" }>, guess: string): boolean {
    const attempt = normalise(guess);
    return attempt.length > 0 && question.answers.some(answer => normalise(answer) === attempt);
}
