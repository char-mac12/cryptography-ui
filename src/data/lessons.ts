import { encryptCaesar } from "../cryptography/ciphers/caesar";
import { encryptVigenere } from "../cryptography/ciphers/vigenere";
import { encryptRailFence } from "../cryptography/ciphers/railFence";
import { getLetterFrequencies } from "../cryptography/analysis/characterFrequency";
import { kasiskiReport } from "../cryptography/analysis/kasiski";
import { nGramFrequencies } from "../cryptography/analysis/nGrams";
import { encryptSubstitution, keywordAlphabet } from "../cryptography/ciphers/substitution";
import { enigma } from "../cryptography/ciphers/enigma";
import { normaliseText } from "../cryptography/utils/textNormaliser";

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
    /** A guessed word to slide along `text`, showing where letters clash. */
    crib?: string;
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

// --- Letters in disguise (simple substitution) ------------------------------

const ZEBRA = keywordAlphabet("ZEBRA");
const SUBSTITUTION_KEYWORD = "NIGHTFALL";
const MILL_PLAIN =
    "THE MEETING WILL BE ON THURSDAY AT THE OLD MILL BY THE RIVER. COME ALONE AND COME AFTER DARK, " +
    "WHEN THE STREETS ARE EMPTY. BRING THE PAPERS THAT WE SPOKE ABOUT, AND THE NAMES OF THE MEN WHO " +
    "WATCHED THE HOUSE. IF THERE IS A LIGHT IN THE WINDOW, WALK ON AND TRY AGAIN THE NEXT NIGHT.";
const MILL = encryptSubstitution(MILL_PLAIN, keywordAlphabet(SUBSTITUTION_KEYWORD));
const MILL_TOP = mostCommonLetter(MILL);

/** The most common group of `n` letters (ties go to the alphabetically first). */
export function mostCommonNGram(text: string, n: number): string {
    const counts = nGramFrequencies(normaliseText(text), n);
    return Object.keys(counts).sort((a, b) => counts[b] - counts[a] || a.localeCompare(b))[0] ?? "";
}
const MILL_TRIGRAM = mostCommonNGram(MILL, 3);

const lettersInDisguise: LearningPath = {
    id: "letters-in-disguise",
    title: "Letters in disguise",
    level: "Intermediate",
    summary: "A scrambled alphabet has far too many keys to try. Break one like a crossword: letter counts, common words, then let the solver finish.",
    steps: [
        {
            id: "mixed-alphabet",
            title: "A scrambled alphabet",
            body: [
                "A simple substitution cipher swaps every letter for another using a scrambled alphabet. An easy way to remember one is a keyword: write the keyword (skipping repeated letters), then the rest of the alphabet in order.",
                `With the keyword ZEBRA, the cipher alphabet is ${ZEBRA}. A becomes Z, B becomes E, and so on. Try it in the Keyword substitution tool.`,
            ],
            link: { label: "Keyword substitution", to: "workshop/keyword-substitution" },
            question: {
                kind: "text",
                prompt: "With the keyword ZEBRA, what does CAB become?",
                answers: [encryptSubstitution("CAB", ZEBRA)],
                explain: `C is the third letter, so it takes the third cipher letter, ${ZEBRA[2]}. A becomes ${ZEBRA[0]} and B becomes ${ZEBRA[1]}: ${encryptSubstitution("CAB", ZEBRA)}.`,
            },
        },
        {
            id: "too-many-keys",
            title: "Far too many keys",
            body: [
                "A Caesar cipher has 25 keys. A scrambled alphabet has 26 × 25 × 24 × … × 1 of them: about 400 million million million million.",
            ],
            question: {
                kind: "choice",
                prompt: "A computer can test a billion keys a second. How long would trying them all take?",
                choices: ["A few minutes", "About a year", "Billions of times the age of the universe"],
                answer: 2,
                explain: "About 13 billion billion years, which is a billion times the age of the universe. Brute force is hopeless, so codebreakers solve it piece by piece instead.",
            },
        },
        {
            id: "frequency",
            title: "Start with E",
            body: [
                "Every E in the message turns into the same cipher letter, so frequency analysis still works: the most common cipher letter is probably E.",
                "Open this message in Frequency analysis.",
            ],
            text: MILL,
            link: { label: "Frequency analysis", to: "analysis/frequency-analysis" },
            question: {
                kind: "text",
                prompt: "Which cipher letter is probably E?",
                answers: [MILL_TOP],
                explain: `${MILL_TOP} is the most common letter. Unlike Caesar, that doesn't give you the rest of the alphabet: each letter has to be found separately.`,
            },
        },
        {
            id: "the",
            title: "Look for THE",
            body: [
                "Common words are the next foothold. THE is the most common word in English, so the most common group of three letters is usually THE, which gives you T and H as well.",
                "Open the message in N-gram analysis and choose trigrams (groups of 3).",
            ],
            text: MILL,
            link: { label: "N-gram analysis", to: "analysis/n-gram-analysis" },
            question: {
                kind: "text",
                prompt: "What's the most common three-letter group?",
                answers: [MILL_TRIGRAM],
                explain: `${MILL_TRIGRAM} is THE in disguise: ${MILL_TRIGRAM[0]} is T, ${MILL_TRIGRAM[1]} is H, and ${MILL_TRIGRAM[2]} is E, which matches the letter count. From here a codebreaker fills in more words like a crossword.`,
            },
        },
        {
            id: "solve",
            title: "Let the solver finish",
            body: [
                "The solver does the crossword for you. It starts from a guess at the alphabet, swaps pairs of letters, and keeps any swap that makes the text read more like English. This is called hill climbing.",
                "Open the message in the Keyword substitution tool and press Solve.",
            ],
            text: MILL,
            link: { label: "Keyword substitution", to: "workshop/keyword-substitution" },
            question: {
                kind: "text",
                prompt: "Which day is the meeting?",
                answers: ["THURSDAY"],
                explain: `Thursday, at the old mill. The keyword was ${SUBSTITUTION_KEYWORD}.`,
            },
        },
    ],
};

// --- How Enigma fell --------------------------------------------------------

const ENIGMA_AS = enigma("AAAAA");
const ENIGMA_HELLO = enigma("HELLO");
const CRIB = "WEATHER";
const CONVOY_PLAIN = "CONVOY REPORT WEATHER CLEAR OVER THE CHANNEL TONIGHT";
const CONVOY = enigma(CONVOY_PLAIN);
const CRIB_AT = normaliseText(CONVOY_PLAIN).indexOf(CRIB);

/** Whether the crib can sit at `offset`: Enigma never encrypts a letter as itself. */
export function cribFits(ciphertext: string, crib: string, offset: number): boolean {
    const letters = normaliseText(ciphertext);
    if (offset < 0 || offset + crib.length > letters.length) return false;
    return [...crib].every((letter, i) => letters[offset + i] !== letter);
}

/** Every position the crib could sit at. */
const CRIB_POSITIONS = Array.from({ length: 60 }, (_, i) => i).filter(offset => cribFits(CONVOY, CRIB, offset));

/** The true crib position plus three nearby positions it clashes at, in order. */
const CRIB_CHOICES = [CRIB_AT, ...Array.from({ length: 30 }, (_, i) => i)
    .filter(offset => !cribFits(CONVOY, CRIB, offset))
    .sort((a, b) => Math.abs(a - CRIB_AT) - Math.abs(b - CRIB_AT))
    .slice(0, 3)]
    .sort((a, b) => a - b);

const howEnigmaFell: LearningPath = {
    id: "how-enigma-fell",
    title: "How Enigma fell",
    level: "Intermediate",
    summary: "The German Enigma machine had more settings than anyone could try. See how it works, the one flaw in its design, and how Bletchley Park used it.",
    steps: [
        {
            id: "stepping",
            title: "A machine that keeps changing",
            body: [
                "Enigma sends each key press through a plugboard, three wired rotors and a reflector, which lights up a lamp. The right-hand rotor turns before every key press, so the wiring changes every time.",
                "Open the Enigma machine and press Reset machine, so it's at the standard settings (rotors I, II and III, starting at AAA, no plugboard). The message box will hold AAAAA.",
            ],
            text: "AAAAA",
            link: { label: "Enigma machine", to: "workshop/enigma" },
            question: {
                kind: "text",
                prompt: "What does AAAAA come out as?",
                answers: [ENIGMA_AS],
                explain: `${ENIGMA_AS}: the same key five times, five different letters. Frequency analysis has nothing to grip.`,
            },
        },
        {
            id: "inverse",
            title: "Its own inverse",
            body: [
                "Because the signal goes through the reflector and back out, Enigma works both ways: set it to the same starting position, type the ciphertext, and out comes the message.",
                `Open this ciphertext in the Enigma machine (reset it first). It's ${ENIGMA_HELLO}.`,
            ],
            text: ENIGMA_HELLO,
            link: { label: "Enigma machine", to: "workshop/enigma" },
            question: {
                kind: "text",
                prompt: "What does it decrypt to?",
                answers: ["HELLO"],
                explain: "HELLO. Operators only needed to agree the day's settings: the same machine both encrypted and decrypted.",
            },
        },
        {
            id: "never-itself",
            title: "The flaw",
            body: [
                "The reflector sends the signal back by a different wire from the one it came in on. That makes the machine its own inverse, but it has a side effect.",
            ],
            question: {
                kind: "choice",
                prompt: "Can Enigma ever encrypt a letter as itself?",
                choices: ["Yes, about 1 time in 26", "No, never"],
                answer: 1,
                explain: "Never. An A can come out as any letter except A. It sounds harmless, but it gave the codebreakers a way in.",
            },
        },
        {
            id: "crib",
            title: "Place the crib",
            body: [
                "German messages were full of predictable words, such as weather reports. A guessed word is called a crib. Since no letter can encrypt as itself, a crib can't sit anywhere one of its letters lines up with the same letter in the ciphertext.",
                `This intercepted message probably contains ${CRIB}. Slide ${CRIB} along under the ciphertext and rule out every position where one of its letters matches the letter above it.`,
            ],
            text: normaliseText(CONVOY),
            crib: CRIB,
            question: {
                kind: "choice",
                prompt: `Only one of these starting letters survives. Which?`,
                choices: CRIB_CHOICES.map(offset => String(offset + 1)),
                answer: CRIB_CHOICES.indexOf(CRIB_AT),
                explain: `Letter ${CRIB_AT + 1}. At each of the others, a letter of ${CRIB} sits under itself, which Enigma can't do. Across the whole message, ${CRIB_POSITIONS.length} positions survive (${CRIB_POSITIONS.map(o => o + 1).join(", ")}), out of ${normaliseText(CONVOY).length - CRIB.length + 1}. Ruling most out for free is what made cribs so useful.`,
            },
        },
        {
            id: "bombe",
            title: "The Bombe",
            body: [
                "With a crib in place, Alan Turing and Gordon Welchman's Bombe, a room-sized electromechanical machine, tested rotor settings against it. It threw out every setting that contradicted the crib, which left a handful to try by hand.",
            ],
            question: {
                kind: "choice",
                prompt: "Why was a well-placed crib so valuable?",
                choices: [
                    "It told the codebreakers the plugboard wiring directly",
                    "It let the Bombe rule out almost every setting, leaving a few to try by hand",
                    "It meant the message didn't need decrypting",
                ],
                answer: 1,
                explain: "A crib turned an impossible search into a few hours' work for the Bombes. Thousands of messages a day were read this way, and historians think it shortened the war by up to two years.",
            },
        },
    ],
};

export const LEARNING_PATHS: LearningPath[] = [firstCodebreak, shuffledLetters, lettersInDisguise, beyondOneAlphabet, howEnigmaFell];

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
