// Builds src/cryptography/analysis/quadgramTable.txt from raw English quadgram
// counts. Run with: npm run build:quadgrams
//
// The table has one character per possible quadgram (26^4 = 456,976), in
// alphabetical order (AAAA, AAAB, ...). Each character is a log10
// probability rounded to STEP and stored as LOW + (code - FIRST_LEVEL) * STEP;
// ABSENT marks quadgrams that never appear. This is ~4x smaller gzipped
// than shipping the raw counts and lookups are a single charCodeAt.
import { readFileSync, writeFileSync } from "node:fs";

const SOURCE = new URL("./data/rawQuadgrams.txt", import.meta.url);
const TARGET = new URL("../src/cryptography/analysis/quadgramTable.txt", import.meta.url);

const LOW = -9.7;
const STEP = 0.08;
const ABSENT = 33; // "!"
const FIRST_LEVEL = 34;
const LAST_LEVEL = 126; // "~"

const counts = new Map();
for (const line of readFileSync(SOURCE, "utf8").split(/\r?\n/)) {
    const [gram, count] = line.trim().split(/\s+/);
    if (gram && /^[A-Za-z]{4}$/.test(gram) && Number(count) > 0) {
        counts.set(gram.toUpperCase(), Number(count));
    }
}

const total = [...counts.values()].reduce((sum, count) => sum + count, 0);
const codes = new Uint8Array(26 ** 4).fill(ABSENT);

for (const [gram, count] of counts) {
    let index = 0;
    for (const char of gram) index = index * 26 + (char.charCodeAt(0) - 65);

    const level = Math.round((Math.log10(count / total) - LOW) / STEP);
    const code = FIRST_LEVEL + level;

    if (level < 0 || code > LAST_LEVEL) {
        throw new Error(`${gram} is outside the table's range; adjust LOW or STEP`);
    }
    codes[index] = code;
}

writeFileSync(TARGET, `${LOW} ${STEP} ${FIRST_LEVEL} ${ABSENT}\n${Buffer.from(codes).toString("latin1")}`);
console.log(`Wrote ${counts.size} quadgrams to ${TARGET.pathname}`);
