import { useState } from "react";
import "./TablesPage.css";
import ReferenceSubpage from "../ReferenceSubpage";
import { ENGLISH_ALPHABET, ENGLISH_LETTER_PROBABILITIES } from "../../../../cryptography/utils/alphabet";
import { morseAlphabet } from "../../../../cryptography/encodings/morseCode";
import { NATO_PHONETIC } from "../../../../cryptography/encodings/natoPhonetic";
import { TAP_CODE } from "../../../../cryptography/encodings/tapCode";
import { polybiusSquare } from "../../../../cryptography/encodings/polybius";
import { encryptBacon } from "../../../../cryptography/ciphers/bacon";
import { atbash } from "../../../../cryptography/ciphers/atbash";
import { rot13 } from "../../../../cryptography/ciphers/rot13";
import { COMMON_ENGLISH_NGRAMS } from "../../../../data/englishNgrams";

const LETTERS = ENGLISH_ALPHABET.split("");
const MAX_FREQUENCY = Math.max(...Object.values(ENGLISH_LETTER_PROBABILITIES));
const TAP_GRID = [
    ["A", "B", "C/K", "D", "E"],
    ["F", "G", "H", "I", "J"],
    ["L", "M", "N", "O", "P"],
    ["Q", "R", "S", "T", "U"],
    ["V", "W", "X", "Y", "Z"],
];

function shifted(row: number, column: number) {
    return LETTERS[(row + column) % 26];
}

function FrequencyTable() {
    const [byFrequency, setByFrequency] = useState(true);
    const letters = byFrequency
        ? [...LETTERS].sort((a, b) => ENGLISH_LETTER_PROBABILITIES[b] - ENGLISH_LETTER_PROBABILITIES[a])
        : LETTERS;

    return (
        <section className="tables-section" aria-labelledby="tables-frequency">
            <div className="tables-heading">
                <h2 id="tables-frequency">English Letter Frequencies</h2>
                <button type="button" className="tables-toggle" onClick={() => setByFrequency(value => !value)}>
                    Sort {byFrequency ? "A–Z" : "by frequency"}
                </button>
            </div>
            <p className="tables-note">How often each letter appears in typical English text. The basis of frequency analysis.</p>
            <div className="frequency-bars">
                {letters.map(letter => {
                    const probability = ENGLISH_LETTER_PROBABILITIES[letter];
                    return (
                        <div className="frequency-row" key={letter}>
                            <span>{letter}</span>
                            <div className="frequency-track">
                                <div style={{ width: `${(probability / MAX_FREQUENCY) * 100}%` }} />
                            </div>
                            <span>{(probability * 100).toFixed(1)}%</span>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}

function TabulaRecta() {
    const [cell, setCell] = useState<{ row: number; column: number } | null>({ row: 10, column: 7 });

    return (
        <section className="tables-section" aria-labelledby="tables-tabula">
            <h2 id="tables-tabula">Tabula Recta (Vigenère Square)</h2>
            <p className="tables-note">
                Each row is the alphabet shifted one more place. To encrypt with Vigenère, find the key letter's row and the
                plaintext letter's column: the ciphertext letter is where they cross. Hover or tap a cell to try it.
            </p>
            <p className="tabula-readout" aria-live="polite">
                {cell
                    ? <>Key <strong>{LETTERS[cell.row]}</strong> + plaintext <strong>{LETTERS[cell.column]}</strong> = ciphertext <strong>{shifted(cell.row, cell.column)}</strong> (a shift of {cell.row})</>
                    : "Hover over a cell."}
            </p>
            <div className="tabula-wrap">
                <table className="tabula" onMouseLeave={() => setCell(null)}>
                    <thead>
                        <tr>
                            <th aria-label="Key" />
                            {LETTERS.map((letter, column) => (
                                <th key={letter} className={cell?.column === column ? "active" : ""}>{letter}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {LETTERS.map((rowLetter, row) => (
                            <tr key={rowLetter}>
                                <th className={cell?.row === row ? "active" : ""}>{rowLetter}</th>
                                {LETTERS.map((_, column) => {
                                    const inLine = cell && (cell.row === row && column <= cell.column || cell.column === column && row <= cell.row);
                                    const isCell = cell?.row === row && cell.column === column;
                                    return (
                                        <td
                                            key={column}
                                            className={isCell ? "selected" : inLine ? "path" : ""}
                                            onMouseEnter={() => setCell({ row, column })}
                                            onClick={() => setCell({ row, column })}
                                        >
                                            {shifted(row, column)}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}

function AlphabetTable() {
    return (
        <section className="tables-section" aria-labelledby="tables-alphabet">
            <h2 id="tables-alphabet">The Alphabet in Every Encoding</h2>
            <p className="tables-note">Each letter's position, its simple cipher equivalents and its encodings side by side.</p>
            <div className="tables-scroll">
                <table className="reference-table">
                    <thead>
                        <tr>
                            <th>Letter</th><th>#</th><th>Atbash</th><th>ROT-13</th><th>ASCII</th><th>Binary</th>
                            <th>Morse</th><th>Bacon</th><th>Polybius</th><th>Tap</th><th>NATO</th>
                        </tr>
                    </thead>
                    <tbody>
                        {LETTERS.map((letter, index) => {
                            const code = letter.charCodeAt(0);
                            const polybius = polybiusSquare.flatMap((row, r) => row.map((cellLetter, c) => [cellLetter, `${r + 1}${c + 1}`]))
                                .find(([cellLetter]) => cellLetter === (letter === "J" ? "I" : letter))?.[1];
                            return (
                                <tr key={letter}>
                                    <td>{letter}</td>
                                    <td>{index + 1}</td>
                                    <td>{atbash(letter)}</td>
                                    <td>{rot13(letter)}</td>
                                    <td>{code}</td>
                                    <td>{code.toString(2).padStart(8, "0")}</td>
                                    <td>{morseAlphabet[letter]}</td>
                                    <td>{encryptBacon(letter)}</td>
                                    <td>{polybius}</td>
                                    <td>{TAP_CODE[letter]}</td>
                                    <td>{NATO_PHONETIC[letter]}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </section>
    );
}

function GridTable({ title, grid, note }: { title: string; grid: string[][]; note: string }) {
    return (
        <div className="grid-table">
            <h3>{title}</h3>
            <table className="reference-table square">
                <thead>
                    <tr><th />{[1, 2, 3, 4, 5].map(n => <th key={n}>{n}</th>)}</tr>
                </thead>
                <tbody>
                    {grid.map((row, r) => (
                        <tr key={r}>
                            <th>{r + 1}</th>
                            {row.map(letter => <td key={letter}>{letter}</td>)}
                        </tr>
                    ))}
                </tbody>
            </table>
            <p className="tables-note">{note}</p>
        </div>
    );
}

function NgramTable() {
    const rows = [
        { label: "Letters", grams: COMMON_ENGLISH_NGRAMS["1"] },
        { label: "Bigrams", grams: COMMON_ENGLISH_NGRAMS["2"] },
        { label: "Trigrams", grams: COMMON_ENGLISH_NGRAMS["3"] },
        { label: "Quadgrams", grams: COMMON_ENGLISH_NGRAMS["4"] },
    ];

    return (
        <section className="tables-section" aria-labelledby="tables-ngrams">
            <h2 id="tables-ngrams">Most Common English N-grams</h2>
            <p className="tables-note">The ten most frequent sequences of each length, most common first.</p>
            <div className="tables-scroll">
                <table className="reference-table">
                    <tbody>
                        {rows.map(row => (
                            <tr key={row.label}>
                                <th>{row.label}</th>
                                {row.grams.split(" ").map(gram => <td key={gram}>{gram}</td>)}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}

function TablesPage() {
    return (
        <ReferenceSubpage
            title="Tables"
            intro="The reference tables codebreakers keep beside them: English letter frequencies, the Vigenère square, the coordinate grids and every encoding of the alphabet."
        >
            <FrequencyTable />
            <NgramTable />
            <TabulaRecta />
            <section className="tables-section" aria-labelledby="tables-grids">
                <h2 id="tables-grids">5×5 Grids</h2>
                <div className="grid-tables">
                    <GridTable title="Polybius Square" grid={polybiusSquare.map(row => row.map(letter => letter === "I" ? "I/J" : letter))} note="Row then column: H is 23. I and J share a cell." />
                    <GridTable title="Tap Code" grid={TAP_GRID} note="Tap the row, pause, tap the column. C and K share a cell." />
                </div>
            </section>
            <AlphabetTable />
        </ReferenceSubpage>
    );
}

export default TablesPage;
