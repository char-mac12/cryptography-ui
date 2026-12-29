import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import {
    CIPHERS, CIPHER_IDS, CRACK_METHODS, ENCODINGS, ENCODING_IDS, InputError,
    analyse, crack, detect, runCipher, runEncoding, type CipherParams,
} from "./operations";

const INSTRUCTIONS = `Exact classical-cryptography tools from the Cryptography Guide (https://char-mac12.github.io/cryptography-ui/).
Language models see text as multi-letter tokens, so letter-level work (shifting, counting, keyed ciphers) done "in your head" often comes out subtly wrong: use these tools for the computation and do the reasoning yourself.
Typical codebreaking flow: detect → analyse (if detect is unsure) → crack with the most likely method → decrypt with the recovered keyParams to confirm.`;

const cipherList = Object.entries(CIPHERS).map(([id, spec]) => `- ${id}: ${spec.description}`).join("\n");
const encodingList = Object.entries(ENCODINGS).map(([id, spec]) => `- ${id}: ${spec.description}`).join("\n");

const cipherParams = {
    key: z.string().optional().describe("Keyword or key (Vigenère, Beaufort, Autokey, keyword-substitution, columnar, Playfair, Four-square first key, Bifid, Hill, ADFGVX transposition keyword, turning grille), the running key passage, the straddling checkerboard top row, or the Jefferson wheel disc order."),
    key2: z.string().optional().describe("Second key: Four-square's or double transposition's second keyword, ADFGVX's 36-character square, or the straddling checkerboard's number to add."),
    shift: z.number().int().min(0).max(25).optional().describe("Caesar shift, or the Jefferson wheel's rows down."),
    a: z.number().int().optional().describe("Affine multiplier (coprime with 26)."),
    b: z.number().int().min(0).max(25).optional().describe("Affine offset."),
    rails: z.number().int().min(2).optional().describe("Rail fence rails."),
    turns: z.number().int().min(2).optional().describe("Scytale letters around the rod."),
    period: z.number().int().min(0).optional().describe("Bifid period (0 = whole message)."),
    enigma: z.object({
        rotors: z.array(z.string()).length(3).optional().describe('Rotors left to right, e.g. ["I","II","III"].'),
        reflector: z.string().optional().describe('"B" or "C".'),
        rings: z.string().optional().describe('Ring settings as three letters, e.g. "AAA".'),
        positions: z.string().optional().describe('Start positions as three letters, e.g. "AAA".'),
        plugboard: z.string().optional().describe('Plugboard pairs, e.g. "AB CD".'),
    }).optional().describe("Enigma settings."),
};

function json(value: unknown) {
    return { content: [{ type: "text" as const, text: JSON.stringify(value, null, 2) }] };
}

/** Runs a tool body, reporting bad input to the model as a tool error rather than a protocol failure. */
function guarded<T>(run: () => T) {
    try {
        return json(run());
    } catch (error) {
        const message = error instanceof InputError || error instanceof Error ? error.message : String(error);
        return { content: [{ type: "text" as const, text: message }], isError: true };
    }
}

const READ_ONLY = { readOnlyHint: true, openWorldHint: false } as const;

export function createServer(version = "0.1.0"): McpServer {
    const server = new McpServer({ name: "cryptography-guide", version }, { instructions: INSTRUCTIONS });

    for (const direction of ["encrypt", "decrypt"] as const) {
        server.registerTool(direction, {
            title: direction === "encrypt" ? "Encrypt" : "Decrypt",
            description: `${direction === "encrypt" ? "Encrypt" : "Decrypt"} text with a classical cipher, exactly. Give the settings the cipher needs:\n${cipherList}`,
            inputSchema: { cipher: z.enum(CIPHER_IDS), text: z.string(), ...cipherParams },
            annotations: READ_ONLY,
        }, ({ cipher, text, ...params }) => guarded(() => ({ cipher, result: runCipher(direction, cipher, text, params as CipherParams) })));
    }

    for (const direction of ["encode", "decode"] as const) {
        server.registerTool(direction, {
            title: direction === "encode" ? "Encode" : "Decode",
            description: `${direction === "encode" ? "Encode" : "Decode"} text with a keyless encoding:\n${encodingList}`,
            inputSchema: { encoding: z.enum(ENCODING_IDS), text: z.string() },
            annotations: READ_ONLY,
        }, ({ encoding, text }) => guarded(() => ({ encoding, result: runEncoding(direction, encoding, text) })));
    }

    server.registerTool("analyse", {
        title: "Analyse text",
        description: "Codebreaking statistics for a text: letter frequencies, index of coincidence (overall and per column for each key length), entropy, English and quadgram scores, common bigrams/trigrams, and Kasiski/Friedman key-length estimates. Use it to tell monoalphabetic from polyalphabetic ciphers and to find Vigenère key lengths.",
        inputSchema: { text: z.string().min(1) },
        annotations: READ_ONLY,
    }, ({ text }) => guarded(() => analyse(text)));

    server.registerTool("detect", {
        title: "Detect cipher",
        description: "Guess which cipher or encoding produced a text, ranked by confidence, with the evidence and, where possible, a decryption and the key (keyParams can be passed straight to decrypt). Start here with an unknown ciphertext.",
        inputSchema: { text: z.string().min(1), limit: z.number().int().min(1).max(20).optional().describe("How many predictions (default 5).") },
        annotations: READ_ONLY,
    }, ({ text, limit }) => guarded(() => detect(text, limit)));

    server.registerTool("crack", {
        title: "Crack a cipher",
        description: `Recover the key of a known cipher type from ciphertext alone (or, for hill-known-word, a word you expect in the message). Methods:
- caesar, affine, rail-fence, scytale: try every key, ranked by English score.
- vigenere, beaufort: key length from column index of coincidence (or keyLength), then each key letter by frequency analysis.
- substitution: hill climbing on quadgram scores (100+ letters).
- columnar: best column order for each keyword length up to 10.
- playfair: simulated annealing over key squares (300+ letters; can take several seconds).
- hill-2x2, hill-3x3: each matrix row scored by letter frequencies, best rows combined.
- hill-known-word: solve a 2×2 key from a known word (knownWord, 5+ letters).
Results include keyParams for the decrypt tool.`,
        inputSchema: {
            method: z.enum(CRACK_METHODS),
            text: z.string().min(1),
            keyLength: z.number().int().min(1).max(30).optional().describe("Vigenère/Beaufort: force this key length."),
            knownWord: z.string().optional().describe("hill-known-word: a word in the plaintext."),
            limit: z.number().int().min(1).max(50).optional().describe("Candidates to return (default 5)."),
        },
        annotations: READ_ONLY,
    }, ({ method, text, ...options }) => guarded(() => crack(method, text, options)));

    return server;
}
