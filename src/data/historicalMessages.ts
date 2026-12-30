import { encryptCaesar } from "../cryptography/ciphers/caesar";
import { encryptVigenere } from "../cryptography/ciphers/vigenere";
import { encryptColumnar } from "../cryptography/ciphers/columnarTransposition";
import { encryptSubstitution, keywordAlphabet } from "../cryptography/ciphers/substitution";
import { enigma } from "../cryptography/ciphers/enigma";
import { normaliseText } from "../cryptography/utils/textNormaliser";
import { LEARNING_PATHS, findLearningPath, mostCommonLetter, type LearningPath } from "./lessons";

/**
 * Historical messages: real texts from history, each with its story and a
 * guided crack using the site's tools. They reuse the learning-path step
 * format, with the story told before the steps and the aftermath after.
 *
 * Every plaintext and key here is the documented historical one. Where the
 * original was written in a form the tools can't take (symbols, a mixed
 * alphabet, a two-stage transposition), the message is re-enciphered with
 * the nearest cipher on the site, and `note` says so.
 */
export interface HistoricalMessage extends LearningPath {
    /** When and where, e.g. "1586 • England". */
    era: string;
    /** Paragraphs told before the first step. */
    story: string[];
    /** Paragraphs shown once every step is done. */
    aftermath: string[];
    /** How this ciphertext differs from the original document. */
    note: string;
}

/** Five-letter groups, as cipher clerks wrote them. */
function groupsOfFive(text: string): string {
    return normaliseText(text).match(/.{1,5}/g)?.join(" ") ?? "";
}

// --- Caesar's own cipher -------------------------------------------------------

// Suetonius, Life of Julius Caesar 56 (J. C. Rolfe's translation).
const SUETONIUS_PLAIN =
    "IF HE HAD ANYTHING CONFIDENTIAL TO SAY, HE WROTE IT IN CIPHER, THAT IS, BY SO CHANGING THE ORDER " +
    "OF THE LETTERS OF THE ALPHABET, THAT NOT A WORD COULD BE MADE OUT.";
const SUETONIUS = encryptCaesar(SUETONIUS_PLAIN, 3);

const caesarsCipher: HistoricalMessage = {
    id: "caesars-cipher",
    title: "Caesar's own cipher",
    era: "c. 50 BC • Rome",
    level: "Beginner",
    summary: "The Roman historian Suetonius described how Julius Caesar hid his letters. Here is that description, hidden Caesar's way.",
    story: [
        "No letter in Caesar's cipher survives, but more than 150 years after his death the historian Suetonius described it in his Lives of the Caesars. Caesar, he wrote, replaced each letter with the one three places further on in the alphabet.",
        "Against enemies who could barely read, let alone suspect a shifted alphabet, that was enough. Below is Suetonius's own account, enciphered exactly as he says Caesar did it.",
    ],
    note: "No genuine Caesar ciphertext exists. This is Suetonius's description (in Rolfe's English translation) enciphered with Caesar's documented shift of three.",
    steps: [
        {
            id: "brute-force",
            title: "Try every shift",
            body: [
                "A shift cipher has only 25 possible keys, so you can simply try them all. Open the message in the Caesar tool: the Brute Force Decryption table underneath lists every shift, best first.",
            ],
            text: SUETONIUS,
            link: { label: "Caesar cipher", to: "workshop/caesar" },
            question: {
                kind: "text",
                prompt: "What shift did Caesar use?",
                answers: ["3", "THREE"],
                explain: "A shift of 3: A became D, B became E, and so on, just as Suetonius says.",
            },
        },
        {
            id: "read-it",
            title: "Read Suetonius",
            body: [
                "With the shift found, the whole message reads: it is the top row of the Brute Force Decryption table, sorted by score.",
            ],
            question: {
                kind: "choice",
                prompt: "According to Suetonius, what did Caesar change to hide his message?",
                choices: ["The order of the words", "The order of the letters of the alphabet", "The language he wrote in"],
                answer: 1,
                explain: "\"By so changing the order of the letters of the alphabet, that not a word could be made out.\" Each letter moved three places along the alphabet.",
            },
        },
    ],
    aftermath: [
        "Suetonius goes on: \"If anyone wishes to decipher these, and get at their meaning, he must substitute the fourth letter of the alphabet, namely D, for A, and so with the others.\" Caesar's nephew Augustus used an even simpler shift of one.",
        "Shift ciphers stayed in use for centuries. In 1915 Russian army messages were still sent with one, and German and Austrian codebreakers read them easily.",
    ],
};

// --- The Babington Plot -------------------------------------------------------

// Thomas Phelippes' forged postscript, added to Mary's letter of 17 July 1586
// (modern spelling, as given by Simon Singh in The Code Book).
const BABINGTON_PLAIN =
    "I WOULD BE GLAD TO KNOW THE NAMES AND QUALITIES OF THE SIX GENTLEMEN WHICH ARE TO ACCOMPLISH THE " +
    "DESIGNMENT, FOR IT MAY BE THAT I SHALL BE ABLE, UPON KNOWLEDGE OF THE PARTIES, TO GIVE YOU SOME FURTHER " +
    "ADVICE NECESSARY TO BE FOLLOWED THEREIN, AS ALSO FROM TIME TO TIME PARTICULARLY HOW YOU PROCEED: AND AS " +
    "SOON AS YOU MAY, FOR THE SAME PURPOSE, WHO BE ALREADY, AND HOW FAR EVERY ONE IS PRIVY HEREUNTO.";
const BABINGTON = encryptSubstitution(BABINGTON_PLAIN, keywordAlphabet("MARYSTUART"));
const BABINGTON_TOP = mostCommonLetter(BABINGTON);

const babingtonPlot: HistoricalMessage = {
    id: "babington-plot",
    title: "The Babington Plot",
    era: "1586 • England",
    level: "Intermediate",
    summary: "Mary, Queen of Scots trusted her cipher with her life. Break the letter that Elizabeth's codebreaker forged in it.",
    story: [
        "In 1586 Mary, Queen of Scots had been Elizabeth I's prisoner for eighteen years. A young Catholic nobleman, Anthony Babington, wrote to her with a plan: six gentlemen would assassinate Elizabeth, and Mary would take the throne.",
        "Their letters were smuggled in and out in beer barrels, enciphered with a nomenclator: a substitution cipher with symbols for letters, plus extra symbols for common words. But the courier was a double agent. Every letter went first to Sir Francis Walsingham, Elizabeth's spymaster, and to his codebreaker Thomas Phelippes.",
        "Phelippes broke the cipher by frequency analysis. When Mary's reply approved the plot, he did something bolder: he forged a postscript in her own cipher, asking Babington for the conspirators' names. That postscript is below.",
    ],
    note: "Mary's cipher used symbols and code words. Here the real postscript is enciphered as a letter-for-letter substitution, so the substitution tools can solve it the way Phelippes did.",
    steps: [
        {
            id: "count",
            title: "Count the symbols",
            body: [
                "A substitution cipher replaces each letter with the same symbol every time, so it keeps English's letter frequencies. Phelippes counted which symbols turned up most. Open the postscript in Frequency analysis.",
            ],
            text: BABINGTON,
            link: { label: "Frequency analysis", to: "analysis/frequency-analysis" },
            question: {
                kind: "text",
                prompt: "Which letter is most common in the ciphertext?",
                answers: [BABINGTON_TOP],
                explain: `${BABINGTON_TOP} is most common, so it very likely stands for E, the most common letter in English. That's the first foothold.`,
            },
        },
        {
            id: "solve",
            title: "Solve the postscript",
            body: [
                "From a foothold like that, a codebreaker guesses common words (THE, AND, OF) and builds out the key a few letters at a time. The Keyword substitution tool's solver does the same thing quickly: it keeps swapping key letters while the text reads more like English.",
            ],
            text: BABINGTON,
            link: { label: "Keyword substitution", to: "workshop/keyword-substitution" },
            question: {
                kind: "text",
                prompt: "How many gentlemen does the postscript ask about?",
                answers: ["SIX", "6"],
                explain: "\"I would be glad to know the names and qualities of the six gentlemen which are to accomplish the designment…\"",
            },
        },
        {
            id: "why",
            title: "Why forge it?",
            body: [
                "Mary's genuine reply was already enough to condemn her. Walsingham wanted more.",
            ],
            question: {
                kind: "choice",
                prompt: "What did Walsingham hope the forged postscript would get him?",
                choices: ["Mary's escape route", "The names of the other conspirators", "The key to Mary's cipher"],
                answer: 1,
                explain: "The names. With them, Walsingham could arrest the whole conspiracy, not just Babington.",
            },
        },
    ],
    aftermath: [
        "Babington was arrested before he could reply, and the conspirators were executed in September 1586. Mary was tried on the evidence of her own deciphered letters and beheaded at Fotheringhay Castle on 8 February 1587.",
        "A weak cipher can be worse than none: Mary wrote openly about the plot because she believed her letters were safe.",
    ],
};

// --- Kryptos -----------------------------------------------------------------

// Kryptos, section 2 (Jim Sanborn, 1990), with the 2006 correction "X LAYER TWO".
// Sanborn's misspelling UNDERGRUUND is in the original.
const K2_PLAIN =
    "IT WAS TOTALLY INVISIBLE HOWS THAT POSSIBLE THEY USED THE EARTHS MAGNETIC FIELD X THE INFORMATION " +
    "WAS GATHERED AND TRANSMITTED UNDERGRUUND TO AN UNKNOWN LOCATION X DOES LANGLEY KNOW ABOUT THIS " +
    "THEY SHOULD ITS BURIED OUT THERE SOMEWHERE X WHO KNOWS THE EXACT LOCATION ONLY WW THIS WAS HIS LAST " +
    "MESSAGE X THIRTY EIGHT DEGREES FIFTY SEVEN MINUTES SIX POINT FIVE SECONDS NORTH SEVENTY SEVEN " +
    "DEGREES EIGHT MINUTES FORTY FOUR SECONDS WEST X LAYER TWO";
const K2_KEY = "ABSCISSA";
const K2 = groupsOfFive(encryptVigenere(normaliseText(K2_PLAIN), K2_KEY));

const kryptosK2: HistoricalMessage = {
    id: "kryptos-k2",
    title: "Kryptos: the second message",
    era: "1990 • CIA headquarters, Virginia",
    level: "Intermediate",
    summary: "A copper sculpture outside the CIA holds four enciphered messages. The second is a Vigenère cipher: break it as the first solvers did.",
    story: [
        "In 1990 the artist Jim Sanborn installed Kryptos in a courtyard at CIA headquarters in Langley, Virginia: a curving copper screen cut through with about 1,800 letters. It holds four messages, K1 to K4.",
        "The first three were broken in the late 1990s, by CIA analyst David Stein in 1998 and independently by computer scientist Jim Gillogly in 1999. (An NSA team had quietly solved them in 1992.) K2 is the longest of the three, and the one that drew the most attention.",
    ],
    note: "Sanborn enciphered K2 with a Vigenère square built on the mixed alphabet KRYPTOSABCDEF…; here the same plaintext and key are used with the standard alphabet, so the Vigenère tool can break it.",
    steps: [
        {
            id: "flat",
            title: "Flat letter counts",
            body: [
                "Open the message in Frequency analysis and compare its shape with English.",
            ],
            text: K2,
            link: { label: "Frequency analysis", to: "analysis/frequency-analysis" },
            question: {
                kind: "choice",
                prompt: "What do the letter counts suggest?",
                choices: [
                    "English letters, rearranged: a transposition",
                    "English's shape, shifted along: a Caesar cipher",
                    "Flattened counts: several alphabets, like Vigenère",
                ],
                answer: 2,
                explain: "The counts are much flatter than English: no letter stands out the way E does. That's the sign of a polyalphabetic cipher, where a keyword switches between several shifted alphabets.",
            },
        },
        {
            id: "key-length",
            title: "Find the key length",
            body: [
                "If the keyword has n letters, every nth letter was shifted by the same key letter. The index of coincidence tool splits the text into columns for each possible length: the right length makes every column look like English (about 0.067).",
            ],
            text: K2,
            link: { label: "Index of coincidence", to: "analysis/index-of-coincidence" },
            question: {
                kind: "text",
                prompt: "How long is the keyword?",
                answers: [String(K2_KEY.length), "EIGHT"],
                explain: "8 letters. Multiples like 16 also score well, because they split each true column in two; the shortest length that works is the key length.",
            },
        },
        {
            id: "crack",
            title: "Recover the keyword",
            body: [
                "Each of the 8 columns is now just a Caesar cipher. Open the message in the Vigenère tool: the crack panel solves each column by frequency analysis and spells out the keyword.",
            ],
            text: K2,
            link: { label: "Vigenère cipher", to: "workshop/vigenere" },
            question: {
                kind: "text",
                prompt: "What is the keyword?",
                answers: [K2_KEY],
                explain: "ABSCISSA: the horizontal coordinate of a point on a graph. Fitting, for a message that ends in a map reference.",
            },
        },
        {
            id: "read",
            title: "Read the message",
            body: [
                "Press \"Use key\" in the Vigenère tool and read the plaintext. The Xs mark full stops, and Sanborn's own spelling mistakes are left in.",
            ],
            question: {
                kind: "text",
                prompt: "\"Who knows the exact location? Only…\" who?",
                answers: ["WW"],
                explain: "WW: widely taken to be William Webster, CIA director when Kryptos was commissioned. The coordinates point to a spot about 50 metres from the sculpture.",
            },
        },
    ],
    aftermath: [
        "In 2006 Sanborn revealed he had dropped a letter when cutting the copper: the message really ends \"X LAYER TWO\", not \"ID BY ROWS\" as solvers had read it. Corrected here.",
        "K4, the last 97 letters, is still unsolved. Sanborn has released three clues (BERLIN, CLOCK and NORTHEAST), and in 2025 put the solution up for auction.",
    ],
};

// Kryptos, section 3: a paraphrase of Howard Carter's account of opening
// Tutankhamun's tomb on 26 November 1922. SLOWLY DESPARATLY is Sanborn's spelling.
const K3_PLAIN =
    "SLOWLY DESPARATLY SLOWLY THE REMAINS OF PASSAGE DEBRIS THAT ENCUMBERED THE LOWER PART OF THE DOORWAY " +
    "WAS REMOVED WITH TREMBLING HANDS I MADE A TINY BREACH IN THE UPPER LEFT HAND CORNER AND THEN WIDENING " +
    "THE HOLE A LITTLE I INSERTED THE CANDLE AND PEERED IN THE HOT AIR ESCAPING FROM THE CHAMBER CAUSED THE " +
    "FLAME TO FLICKER BUT PRESENTLY DETAILS OF THE ROOM WITHIN EMERGED FROM THE MIST X CAN YOU SEE ANYTHING Q";
const K3_KEY = "KRYPTOS";
const K3 = groupsOfFive(encryptColumnar(normaliseText(K3_PLAIN), K3_KEY));

const kryptosK3: HistoricalMessage = {
    id: "kryptos-k3",
    title: "Kryptos: the third message",
    era: "1990 • CIA headquarters, Virginia",
    level: "Intermediate",
    summary: "The third Kryptos message keeps every letter of its plaintext and just moves them. Spot the transposition and put it back in order.",
    story: [
        "Kryptos's third section looks nothing like the second. Where K2's letters were evenly spread, K3 is full of E, T and A, the most common letters in English.",
        "Its plaintext turned out to come from 1922, half a world away from Langley.",
    ],
    note: "Sanborn scrambled K3 by writing it in a grid and turning the grid twice. Here the same plaintext is scrambled with a single columnar transposition, keyword KRYPTOS, which the columnar solver can undo.",
    steps: [
        {
            id: "english-letters",
            title: "English letters, wrong order",
            body: [
                "Open the message in Frequency analysis.",
            ],
            text: K3,
            link: { label: "Frequency analysis", to: "analysis/frequency-analysis" },
            question: {
                kind: "choice",
                prompt: "What kind of cipher do the letter counts point to?",
                choices: [
                    "A transposition: the letters are English, only moved",
                    "A Caesar cipher: English's shape, shifted",
                    "A Vigenère cipher: flattened counts",
                ],
                answer: 0,
                explain: "The counts match English, E, T and A included, but the text doesn't read. Same letters in a different order means transposition.",
            },
        },
        {
            id: "columns",
            title: "Find the columns",
            body: [
                "A columnar transposition writes the message in rows under a keyword, then reads the columns out in the keyword's alphabetical order. Paste the message into the Detector: it tries every number of columns up to 12 and the best column order for each.",
            ],
            text: K3,
            link: { label: "the Detector", to: "detector" },
            question: {
                kind: "text",
                prompt: "How many columns were used?",
                answers: [String(K3_KEY.length), "SEVEN"],
                explain: "7 columns, one for each letter of KRYPTOS.",
            },
        },
        {
            id: "read",
            title: "Whose words are these?",
            body: [
                "Read the decryption. It describes making a hole in a sealed doorway and looking through by candlelight.",
            ],
            question: {
                kind: "choice",
                prompt: "Whose tomb is being opened?",
                choices: ["Tutankhamun's", "Cleopatra's", "Alexander the Great's"],
                answer: 0,
                explain: "Tutankhamun's. It paraphrases the archaeologist Howard Carter's account of 26 November 1922, ending with Lord Carnarvon's question: \"Can you see anything?\"",
            },
        },
    ],
    aftermath: [
        "Carter's famous reply was \"Yes, wonderful things.\" The sealed doorway led into the antechamber of the most intact royal tomb ever found in Egypt.",
        "K3 ends with a Q, which may be a question mark, or may lead into K4: the fourth section, still unbroken, starts straight after it on the sculpture.",
    ],
};

// --- The Gold-Bug ----------------------------------------------------------------

// Edgar Allan Poe, "The Gold-Bug" (1843): Captain Kidd's cipher, as Legrand reads it.
export const GOLD_BUG_SYMBOLS =
    "53‡‡†305))6*;4826)4‡.)4‡);806*;48†8¶60))85;1‡(;:‡*8†83(88)5*†;46(;88*96*?;8)*‡(;485);5*†2:*‡(;4956*2(5*—4)8¶8*;" +
    "4069285);)6†8)4‡‡;1(‡9;48081;8:8‡1;48†85;4)485†528806*81(‡9;48;(88;4(‡?34;48)4‡;161;:188;‡?;";
const GOLD_BUG_PLAIN =
    "A GOOD GLASS IN THE BISHOPS HOSTEL IN THE DEVILS SEAT FORTY ONE DEGREES AND THIRTEEN MINUTES NORTHEAST AND BY NORTH " +
    "MAIN BRANCH SEVENTH LIMB EAST SIDE SHOOT FROM THE LEFT EYE OF THE DEATHS HEAD A BEE LINE FROM THE TREE THROUGH THE SHOT FIFTY FEET OUT";
// Any one-for-one swap of Poe's symbols gives the same pattern of repeats; letters let the tools read it.
const GOLD_BUG = groupsOfFive(encryptSubstitution(normaliseText(GOLD_BUG_PLAIN), keywordAlphabet("KIDD")));
const GOLD_BUG_TOP = mostCommonLetter(GOLD_BUG);

const goldBug: HistoricalMessage = {
    id: "gold-bug",
    title: "The Gold-Bug",
    era: "1843 • Edgar Allan Poe",
    level: "Intermediate",
    summary: "The short story that taught a generation to break ciphers. Solve Captain Kidd's treasure note the way Poe's hero does.",
    story: [
        "In 1843 Edgar Allan Poe won a $100 prize for \"The Gold-Bug\", a story about William Legrand, who finds a scrap of parchment that turns out to be pirate Captain Kidd's directions to buried treasure. Poe was already famous for codebreaking: in 1839 and 1840 he had challenged magazine readers to send him ciphers and claimed to have solved them all.",
        `The note is written in printer's symbols: ${GOLD_BUG_SYMBOLS.slice(0, 40).match(/.{1,8}/gu)!.join(" ")}… Legrand reasons through it step by step, and the story walks the reader through every deduction. It's fiction, but generations of codebreakers, including William Friedman, said it was what first drew them in.`,
    ],
    note: "Poe's note uses symbols like ‡, † and ¶. Here each symbol is swapped for a letter, one for one, so the tools can read it. The pattern of repeated letters is exactly Poe's, and so is the answer.",
    steps: [
        {
            id: "count",
            title: "Count the symbols",
            body: [
                "Legrand starts by counting. In Kidd's note the symbol 8 appears 33 times, far more than any other, and since E is the most common letter in English, he guesses 8 is E. Open the letter version in Frequency analysis.",
            ],
            text: GOLD_BUG,
            link: { label: "Frequency analysis", to: "analysis/frequency-analysis" },
            question: {
                kind: "text",
                prompt: "Which letter here plays the part of Poe's 8?",
                answers: [GOLD_BUG_TOP],
                explain: `${GOLD_BUG_TOP} is the most common letter, just as 8 is the most common symbol, so it stands for E.`,
            },
        },
        {
            id: "the",
            title: "Find THE",
            body: [
                "Next Legrand looks for the most common word in English, THE: a group of three symbols that keeps recurring and ends in E. In Kidd's note ;48 appears seven times, giving him T and H as well. N-gram analysis finds the most common three-letter groups for you.",
            ],
            text: GOLD_BUG,
            link: { label: "N-gram analysis", to: "analysis/n-gram-analysis" },
            question: {
                kind: "choice",
                prompt: "Why look for THE rather than any other word?",
                choices: ["It's the most common word in English", "It's the shortest word", "Pirates used it as a code word"],
                answer: 0,
                explain: "THE is by far the most common English word, and it ends in E, which Legrand already has. Once T and H are known, words like TREE and THROUGH start to appear.",
            },
        },
        {
            id: "solve",
            title: "Read Kidd's directions",
            body: [
                "From there Legrand fills in letters one word at a time. The Keyword substitution tool's solver does the same work in a moment.",
            ],
            text: GOLD_BUG,
            link: { label: "Keyword substitution", to: "workshop/keyword-substitution" },
            question: {
                kind: "text",
                prompt: "How many feet out from the tree is the treasure line drawn?",
                answers: ["FIFTY", "50"],
                explain: "\"A bee line from the tree through the shot fifty feet out.\" The note has no spaces, so even once it's deciphered Legrand still has to work out where the words break.",
            },
        },
    ],
    aftermath: [
        "Deciphered, the directions still need decoding: the \"bishop's hostel\" is an old manor house, the \"devil's seat\" a ledge in the rocks, and \"shoot from the left eye of the death's-head\" means dropping the gold-bug through the eye socket of a skull nailed to a tree branch. Legrand finds Kidd's chest of gold and jewels.",
        "The story made simple substitution ciphers a popular pastime, and it remains one of the clearest explanations of frequency analysis ever written.",
    ],
};

// --- Operation Barbarossa -------------------------------------------------------

// A German army Enigma message from July 1941, the invasion of the Soviet Union:
// Wehrmacht Enigma I, reflector B, rotors II IV V, rings B U L, start BLA.
const BARBAROSSA_SETTINGS = { rotors: "II IV V", reflector: "B", rings: "BUL", positions: "BLA", plugboard: "AV BS CG DL FU HZ IN KM OW RX" };
const BARBAROSSA =
    "EDPUD NRGYS ZRCXN UYTPO MRMBO FKTBZ REZKM LXLVE FGUEY SIOZV EQMIK UBPMM YLKLT TDEIS MDICA GYKUA CTCDO MOHWX " +
    "MUUIA UBSTS LRNBZ SZWNR FXWFY SSXJZ VIJHI DISHP RKLKA YUPAD TXQSP INQMA TLPIF SVKDA SCTAC DPBOP VHJK";
const letters = (text: string) => [...text].map(letter => letter.charCodeAt(0) - 65) as [number, number, number];
export const BARBAROSSA_PLAIN = enigma(BARBAROSSA, {
    rotors: ["II", "IV", "V"], reflector: "B", rings: letters("BUL"), positions: letters("BLA"), plugboard: BARBAROSSA_SETTINGS.plugboard,
});

const barbarossa: HistoricalMessage = {
    id: "barbarossa",
    title: "An Enigma message from 1941",
    era: "1941 • Eastern Front",
    level: "Intermediate",
    summary: "A real German army Enigma message from the invasion of the Soviet Union. Set the machine as the operator did and read it.",
    story: [
        "On 22 June 1941 Germany invaded the Soviet Union in Operation Barbarossa. Its army units reported by radio, enciphered on the Enigma machine, and both the Soviets and the British at Bletchley Park listened in.",
        "This message survives with its full settings, so it can be read exactly as its intended recipient read it. That makes it a favourite worked example for anyone building an Enigma simulator, including this site's.",
    ],
    note: "This is the real ciphertext of the first part of the message, decrypted with its documented settings. The site's Enigma reproduces the original plaintext exactly.",
    steps: [
        {
            id: "set",
            title: "Set the machine",
            body: [
                "Every Enigma operator set up the machine from a key sheet: which three rotors and in what order, the ring setting on each rotor, the plugboard cables, and a starting position for the message.",
                "For this message: rotors II, IV and V; reflector B; rings B, U and L; plugboard AV BS CG DL FU HZ IN KM OW RX; start position BLA. Opening it in the Enigma tool sets all of these for you, so check each one against the list.",
            ],
            text: BARBAROSSA,
            link: { label: "Enigma machine", to: "workshop/enigma", params: BARBAROSSA_SETTINGS },
            question: {
                kind: "text",
                prompt: "Which town is named twice in the first line of the plaintext?",
                answers: ["KURTINOWA"],
                explain: "KURTINOWA KURTINOWA. Place names were written twice, so a single garbled letter in transmission couldn't change where the troops went.",
            },
        },
        {
            id: "conventions",
            title: "Read the German",
            body: [
                `The plaintext starts ${BARBAROSSA_PLAIN.slice(0, 35)}… Enigma had no space bar, no numbers and no punctuation, so operators followed conventions: X for a full stop or a gap between words, numbers spelt out, and CH written as Q.`,
            ],
            question: {
                kind: "choice",
                prompt: "\"UM EINS AQT DREI NULL UHR\" means \"at 1 8 3 0 hours\". What has AQT replaced?",
                choices: ["ACHT (eight), with CH written as Q", "AUGUST", "A code word for the attack"],
                answer: 0,
                explain: "ACHT, eight. Writing CH as Q saved a letter. The whole message reads roughly: \"Reconnaissance unit from Kurtinowa, north-west of Sebezh, on the flight corridor towards Dubrowki and Opotschka. Attacked at 18:30. Infantry regiment…\"",
            },
        },
        {
            id: "cribs",
            title: "A weakness in the routine",
            body: [
                "Look again at how the message is written: doubled place names, X between words, stock military phrases.",
            ],
            question: {
                kind: "choice",
                prompt: "Why did routine like this help codebreakers?",
                choices: [
                    "It let them guess pieces of plaintext (cribs) to test settings against",
                    "It made the messages shorter",
                    "It changed the rotor wiring",
                ],
                answer: 0,
                explain: "Predictable words gave codebreakers cribs: a guess at part of the plaintext. Since Enigma never encrypts a letter as itself, a crib rules out many positions straight away, and the Bombe machines tested the rest. The \"How Enigma fell\" learning path shows how.",
            },
        },
    ],
    aftermath: [
        "German army Enigma keys were among the hardest for Bletchley Park to break, because army operators were often more disciplined than air force ones. But traffic like this was read in large quantities as the war went on, and intelligence from Enigma, codenamed Ultra, was passed to the Soviets in disguised form.",
        "The settings here were only good for one day. The next morning every operator turned to a new line of the key sheet, and the codebreakers had to start again.",
    ],
};

// --- PT-109 -------------------------------------------------------------------

// Coastwatcher Playfair message after PT-109 was sunk (August 1943), key ROYAL NEW ZEALAND NAVY,
// as given in David Kahn's The Codebreakers. Doubled letters were left as they were, not split with X.
const PT109 =
    "KXJEY UREBE ZWEHE WRYTU HEYFS KREHE GOYFI WTTTU OLKSY CAJPO BOTEI ZONTX BYBNT GONEY CUZWR GDSON SXBOU YWRHE BAAHY USEDQ";
const PT109_KEY = "ROYAL NEW ZEALAND NAVY";

const pt109: HistoricalMessage = {
    id: "pt-109",
    title: "PT-109",
    era: "1943 • Solomon Islands",
    level: "Beginner",
    summary: "When John F. Kennedy's boat was sunk, the news went out in a Playfair cipher. You have the key: read it, and find the coastwatchers' shortcut.",
    story: [
        "On the night of 2 August 1943 a Japanese destroyer rammed and sank the US Navy torpedo boat PT-109 in the Solomon Islands. Two of its crew died; the survivors, led by a young lieutenant named John F. Kennedy, swam to a small island.",
        "Allied coastwatchers, who hid on Japanese-held islands and reported by radio, sent messages about the missing boat in the Playfair cipher: quick to use by hand, and good enough for news that only mattered for a few hours.",
    ],
    note: "This is the ciphertext and key as given in David Kahn's The Codebreakers.",
    steps: [
        {
            id: "decrypt",
            title: "Decrypt it",
            body: [
                `The key was ${PT109_KEY}. Playfair builds a 5×5 square from the key's letters, then enciphers the message two letters at a time. Open the message in the Playfair tool: the key is filled in for you.`,
            ],
            text: PT109,
            link: { label: "Playfair", to: "workshop/playfair", params: { keyword: PT109_KEY } },
            question: {
                kind: "text",
                prompt: "How many crew does the message report?",
                answers: ["TWELVE", "12"],
                explain: "\"PT boat one owe nine lost in action in Blackett Strait two miles SW Meresu Cove X crew of twelve X request any information.\" ONE OWE NINE spells out 109, with OWE for zero, so the number can't be misread.",
            },
        },
        {
            id: "doubled",
            title: "BLACKESS Strait?",
            body: [
                "Look closely at the decryption: the strait comes out as BLACKESS, not BLACKETT. Standard Playfair splits a doubled pair like TT with an X before enciphering, because the square has no rule for two identical letters.",
            ],
            question: {
                kind: "choice",
                prompt: "What explains BLACKESS?",
                choices: [
                    "The coastwatchers left doubled letters as they were, so TT was sent as TT",
                    "The radio operator misspelt Blackett",
                    "The key was wrong",
                ],
                answer: 0,
                explain: "This network skipped the X rule and sent doubled pairs unchanged. Decrypting TT the standard way gives SS, which is why the tool shows BLACKESS. You can see the TT in the ciphertext, in the group WTTTU.",
            },
        },
    ],
    aftermath: [
        "Two islanders, Biuku Gasa and Eroni Kumana, found the survivors and carried a message Kennedy scratched on a coconut husk to the coastwatcher Reginald Evans. The crew was rescued on 8 August 1943.",
        "Kennedy kept the coconut on his desk in the Oval Office when he became president. A Playfair message only needed to stay secret for a few hours, and for that it did the job.",
    ],
};

export const HISTORICAL_MESSAGES: HistoricalMessage[] = [caesarsCipher, babingtonPlot, goldBug, barbarossa, pt109, kryptosK2, kryptosK3];

export function isHistoricalMessage(path: LearningPath): path is HistoricalMessage {
    return "story" in path;
}

/** The plaintext behind each message, for tests. */
export const HISTORICAL_PLAINTEXTS: Record<string, string> = {
    "caesars-cipher": SUETONIUS_PLAIN,
    "babington-plot": BABINGTON_PLAIN,
    "kryptos-k2": K2_PLAIN,
    "kryptos-k3": K3_PLAIN,
    "gold-bug": GOLD_BUG_PLAIN,
    "barbarossa": BARBAROSSA_PLAIN,
    "pt-109": "PT BOAT ONE OWE NINE LOST IN ACTION IN BLACKETT STRAIT TWO MILES SW MERESU COVE X CREW OF TWELVE X REQUEST ANY INFORMATION",
};

/** A learning path or historical message by id: both open on the lesson page. */
export function findLessonOrMessage(id: string): LearningPath | undefined {
    return findLearningPath(id) ?? HISTORICAL_MESSAGES.find(message => message.id === id);
}

/** The list a path belongs to, for "next" links. */
export function siblingsOf(path: LearningPath): LearningPath[] {
    return isHistoricalMessage(path) ? HISTORICAL_MESSAGES : LEARNING_PATHS;
}
