import { useEffect, useRef, useState } from 'react';
import TabulaRecta from '../../../../../../Shared/TabulaRecta/TabulaRecta';
import { ENGLISH_ALPHABET } from '../../../../../../../../cryptography/utils/alphabet';
import './VigenereVisualisation.css';

type Props = {
    /** Plaintext when encrypting, ciphertext when decrypting. */
    text: string;
    keyword: string;
    mode: 'encrypt' | 'decrypt';
};

/** Longer messages show their last letters, to keep the strip readable. */
const MAX_COLUMNS = 60;

const index = (letter: string) => ENGLISH_ALPHABET.indexOf(letter);
const letterAt = (i: number) => ENGLISH_ALPHABET[((i % 26) + 26) % 26];

/**
 * The keyword repeated under the message, one column per letter, with each
 * letter's shift. The selected column is traced on the Vigenère square.
 */
function VigenereVisualisation({ text, keyword, mode }: Props) {
    const [picked, setPicked] = useState<number | null>(null);
    const stripRef = useRef<HTMLDivElement>(null);

    // While following the last letter, keep the end of the strip in view as you type.
    useEffect(() => {
        const strip = stripRef.current;
        if (strip && picked === null) strip.scrollLeft = strip.scrollWidth;
    }, [text, picked]);

    const key = keyword.toUpperCase().replace(/[^A-Z]/g, '');
    if (!key) {
        return <p className="vigenere-visual-empty">Enter a keyword to see how each letter is shifted.</p>;
    }

    const letters = [...text.toUpperCase()].filter(char => /[A-Z]/.test(char));
    if (letters.length === 0) {
        return <p className="vigenere-visual-empty">Type a message to see the keyword lined up under it.</p>;
    }

    const allColumns = letters.map((letter, i) => {
        const keyLetter = key[i % key.length];
        const shift = index(keyLetter);
        const result = mode === 'encrypt' ? letterAt(index(letter) + shift) : letterAt(index(letter) - shift);
        const plain = mode === 'encrypt' ? letter : result;
        return { i, letter, keyLetter, shift, result, plain };
    });
    const offset = Math.max(0, allColumns.length - MAX_COLUMNS);
    const columns = allColumns.slice(offset);

    // Follow the last letter typed unless a column has been picked (and still exists).
    const selectedIndex = picked !== null && picked < allColumns.length ? picked : allColumns.length - 1;
    const selected = allColumns[selectedIndex];

    return (
        <div className="vigenere-visualisation">
            <div className="vigenere-strip-wrap" ref={stripRef}>
                <div className="vigenere-strip" role="group" aria-label="Message letters with their key letters">
                    <div className="vigenere-column labels" aria-hidden="true">
                        <span>{mode === 'encrypt' ? 'Plain' : 'Cipher'}</span>
                        <span>Key</span>
                        <span>Shift</span>
                        <span>{mode === 'encrypt' ? 'Cipher' : 'Plain'}</span>
                    </div>
                    {columns.map(column => (
                        <button
                            type="button"
                            key={column.i}
                            className={column.i === selectedIndex ? 'vigenere-column selected' : 'vigenere-column'}
                            onClick={() => setPicked(column.i)}
                            aria-pressed={column.i === selectedIndex}
                            aria-label={`Letter ${column.i + 1}: ${column.letter} with key ${column.keyLetter} gives ${column.result}`}
                        >
                            <span>{column.letter}</span>
                            <span>{column.keyLetter}</span>
                            <span>{column.shift}</span>
                            <span>{column.result}</span>
                        </button>
                    ))}
                </div>
            </div>
            {offset > 0 && <p className="vigenere-visual-note">Showing the last {MAX_COLUMNS} letters.</p>}

            <p className="vigenere-readout" aria-live="polite">
                {mode === 'encrypt'
                    ? <>Key <strong>{selected.keyLetter}</strong> (shift {selected.shift}) + <strong>{selected.letter}</strong> = <strong>{selected.result}</strong>: find row {selected.keyLetter}, column {selected.letter}.</>
                    : <>In row <strong>{selected.keyLetter}</strong>, <strong>{selected.letter}</strong> is under column <strong>{selected.result}</strong>, so it decrypts to {selected.result} (shift back {selected.shift}).</>}
            </p>

            <TabulaRecta cell={{ row: selected.shift, column: index(selected.plain) }} />
        </div>
    );
}

export default VigenereVisualisation;
