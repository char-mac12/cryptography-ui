import '../../Shared/toolLayout.css';
import './FourSquareTool.css';
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import CipherModeSelector from '../../../CipherShared/CipherModeSelector/CipherModeSelector';
import CipherTextArea from '../../../CipherShared/CipherTextArea/CipherTextArea';
import KeywordInput from '../../../Shared/KeywordInput/KeywordInput';
import LetterSquare from '../../Shared/LetterSquare/LetterSquare';
import { useCipherText } from '../../../CipherShared/useCipherText';
import { useHandoff } from '../../../../../Shared/handoff';
import { usePersistentState } from '../../../../../Shared/usePersistentState';
import { decryptFourSquare, encryptFourSquare, fourSquares } from '../../../../../../../cryptography/ciphers/fourSquare';

function find(square: string[][], letter: string): [number, number] | null {
    for (let r = 0; r < 5; r++) {
        const c = square[r].indexOf(letter);
        if (c !== -1) return [r, c];
    }
    return null;
}

function FourSquareTool() {
    const [key1, setKey1] = usePersistentState("four-square.key1", "EXAMPLE");
    const [key2, setKey2] = usePersistentState("four-square.key2", "KEYWORD");
    const { mode, setMode, swap, load, setInput, plaintext, ciphertext } = useCipherText(
        text => encryptFourSquare(text, key1, key2),
        text => decryptFourSquare(text, key1, key2),
        "four-square",
    );
    useHandoff("four-square", handoff => load(handoff.text, "decrypt"));

    const [topLeft, topRight, bottomLeft, bottomRight] = fourSquares(key1, key2);
    // Trace the last pair of the plaintext: its rectangle across the four squares.
    const plainLetters = plaintext.toUpperCase().replace(/J/g, 'I').replace(/[^A-Z]/g, '');
    const padded = plainLetters.length % 2 ? plainLetters + 'X' : plainLetters;
    const pair = padded.slice(-2);
    const a = pair.length === 2 ? find(topLeft, pair[0]) : null;
    const b = pair.length === 2 ? find(bottomRight, pair[1]) : null;
    const mark = (cell: [number, number] | null) => new Set(cell ? [`${cell[0]},${cell[1]}`] : []);
    const cipherPair = a && b ? topRight[a[0]][b[1]] + bottomLeft[b[0]][a[1]] : '';

    return (
        <div className="tool-layout">
            <InfoPanel text="Delastelle's four-square cipher uses two plain alphabet squares and two keyed squares. Each pair of letters is found in the plain squares (top left and bottom right); the two letters at the other corners of the rectangle they make, in the keyed squares, are the ciphertext. Working on pairs hides single-letter frequencies, but pair frequencies still give it away with enough text." />

            <CipherModeSelector mode={mode} setMode={setMode} />
            <div className="tool-settings">
                <KeywordInput label="Top-right keyword" placeholder="First keyword..." value={key1} onChange={setKey1} />
                <KeywordInput label="Bottom-left keyword" placeholder="Second keyword..." value={key2} onChange={setKey2} />
            </div>

            <CipherTextArea mode={mode} plaintext={plaintext} setPlaintext={setInput} ciphertext={ciphertext} setCiphertext={setInput} onSwap={swap} />

            <section className="tool-section">
                <ToolHeader title="The Four Squares" />
                {cipherPair && (
                    <p className="tool-muted" aria-live="polite">
                        Last pair: <span className="tool-chip">{pair}</span> → <span className="tool-chip">{cipherPair}</span>. Find {pair[0]} top left and {pair[1]} bottom right; the other corners of their rectangle are the cipher letters.
                    </p>
                )}
                <div className="four-squares" tabIndex={0} role="region" aria-label="The four squares (scrolls sideways)">
                    <LetterSquare rows={topLeft} caption="Top left: plain alphabet" highlight={mark(a)} muted />
                    <LetterSquare rows={topRight} caption={`Top right: keyed with ${key1}`} highlight={mark(a && b ? [a[0], b[1]] : null)} />
                    <LetterSquare rows={bottomLeft} caption={`Bottom left: keyed with ${key2}`} highlight={mark(a && b ? [b[0], a[1]] : null)} />
                    <LetterSquare rows={bottomRight} caption="Bottom right: plain alphabet" highlight={mark(b)} muted />
                </div>
            </section>
        </div>
    );
}

export default FourSquareTool;
