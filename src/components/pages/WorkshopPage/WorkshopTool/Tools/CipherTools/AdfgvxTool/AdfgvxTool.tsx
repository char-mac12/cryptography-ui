import '../../Shared/toolLayout.css';
import './AdfgvxTool.css';
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import CipherModeSelector from '../../../CipherShared/CipherModeSelector/CipherModeSelector';
import CipherTextArea from '../../../CipherShared/CipherTextArea/CipherTextArea';
import KeywordInput from '../../../Shared/KeywordInput/KeywordInput';
import NoticeBox from '../../../Shared/NoticeBox/NoticeBox';
import LetterSquare from '../../Shared/LetterSquare/LetterSquare';
import { useCipherText } from '../../../CipherShared/useCipherText';
import { useHandoff } from '../../../../../Shared/handoff';
import { usePersistentState } from '../../../../../Shared/usePersistentState';
import { ADFGVX_DEFAULT_SQUARE, adfgvxGrid, adfgvxSubstitute, adfgvxUntranspose, decryptAdfgvx, encryptAdfgvx, type AdfgvxGrid } from '../../../../../../../cryptography/ciphers/adfgvx';

const ALL = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
/** Rows of the grid shown; long messages are cut short. */
const GRID_ROWS = 12;

const pairsOf = (text: string) => text.match(/.{1,2}/g) ?? [];

function Grid({ grid }: { grid: AdfgvxGrid }) {
    const shown = grid.rows.slice(0, GRID_ROWS);
    return (
        <>
            <div className="tool-table-wrap adfgvx-grid-wrap" tabIndex={0} role="region" aria-label="Transposition grid (scrolls sideways on small screens)">
                <table className="tool-table adfgvx-grid" aria-label="Transposition grid">
                    <thead>
                        <tr>{grid.header.map((char, column) => <th key={column} scope="col">{char}</th>)}</tr>
                        <tr className="adfgvx-order">{grid.rank.map((position, column) => <th key={column} scope="col">{position}</th>)}</tr>
                    </thead>
                    <tbody>
                        {shown.map((row, r) => (
                            <tr key={r}>{grid.header.map((_, column) => <td key={column}>{row[column] ?? ''}</td>)}</tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {grid.rows.length > GRID_ROWS && <p className="tool-muted">Showing the first {GRID_ROWS} of {grid.rows.length} rows.</p>}
        </>
    );
}

function Columns({ grid }: { grid: AdfgvxGrid }) {
    return (
        <ol className="adfgvx-columns">
            {grid.columns.map(({ column, letters }, position) => (
                <li key={column}>
                    <span className="adfgvx-column-label">{position + 1} · {grid.header[column]}</span>
                    <span className="tool-chip">{letters.length > 40 ? `${letters.slice(0, 40)}…` : letters || '(empty)'}</span>
                </li>
            ))}
        </ol>
    );
}

function squareProblem(square: string): string | null {
    const clean = square.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const missing = [...ALL].filter(char => !clean.includes(char));
    if (clean.length !== 36 || missing.length) {
        return `The square needs each letter and digit exactly once (36 characters)${missing.length ? `; missing ${missing.join(' ')}` : ''}. Using the default square for now.`;
    }
    return null;
}

function AdfgvxTool() {
    const [squareText, setSquareText] = usePersistentState("adfgvx.square", ADFGVX_DEFAULT_SQUARE);
    const [keyword, setKeyword] = usePersistentState("adfgvx.keyword", "PRIVACY");
    const problem = squareProblem(squareText);
    const square = problem ? ADFGVX_DEFAULT_SQUARE : squareText.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const { mode, setMode, swap, load, setInput, plaintext, ciphertext } = useCipherText(
        text => encryptAdfgvx(text, square, keyword),
        text => decryptAdfgvx(text, square, keyword),
        "adfgvx",
    );
    useHandoff("adfgvx", handoff => {
        load(handoff.text, "decrypt");
        if (typeof handoff.params?.keyword === "string") setKeyword(handoff.params.keyword);
    });

    const squareChars = square;
    const rows = Array.from({ length: 6 }, (_, r) => [...square.slice(r * 6, r * 6 + 6)]);
    // The letter pairs before transposition: from the plaintext when
    // encrypting, from undoing the transposition when decrypting.
    const cleanCipher = ciphertext.toUpperCase().replace(/[^ADFGVX]/g, '');
    const pairs = mode === 'encrypt' ? adfgvxSubstitute(plaintext, square) : adfgvxUntranspose(cleanCipher, keyword);
    const grid = pairs ? adfgvxGrid(pairs, keyword) : null;
    const lookups = pairsOf(pairs).filter(pair => pair.length === 2).slice(0, 30);
    const keywordName = keyword.toUpperCase() || 'the keyword';
    const width = grid?.header.length ?? 0;

    const squareEl = (
        <LetterSquare rows={rows} labels="ADFGVX" caption="ADFGVX square" />
    );
    const substitution = lookups.length > 0 && (
        <ol className="adfgvx-lookups" aria-label="Letter pairs">
            {lookups.map((pair, i) => {
                const index = 'ADFGVX'.indexOf(pair[0]) * 6 + 'ADFGVX'.indexOf(pair[1]);
                return <li key={i}><span className="adfgvx-char">{squareChars[index] ?? '?'}</span><span className="tool-chip">{pair}</span></li>;
            })}
            {pairsOf(pairs).length > 30 && <li className="tool-muted">…</li>}
        </ol>
    );

    return (
        <div className="tool-layout">
            <InfoPanel text="The German army's ADFGVX cipher (1918) turned each letter or digit into two of the letters A, D, F, G, V and X, its row and column in a mixed 6×6 square, chosen because they sound very different in Morse code. The letters were then shuffled with a keyword columnar transposition. French cryptanalyst Georges Painvin broke it in June 1918 during the German spring offensive." />

            <CipherModeSelector mode={mode} setMode={setMode} />
            <div className="tool-settings">
                <KeywordInput label="Square (36 letters and digits)" placeholder={ADFGVX_DEFAULT_SQUARE} value={squareText} onChange={setSquareText} />
                <KeywordInput label="Transposition keyword" placeholder="Enter a keyword..." value={keyword} onChange={setKeyword} />
            </div>
            {problem && <NoticeBox text={problem} />}

            <CipherTextArea mode={mode} plaintext={plaintext} setPlaintext={setInput} ciphertext={ciphertext} setCiphertext={setInput} onSwap={swap} />

            {mode === 'encrypt' ? (
                <>
                    <section className="tool-section">
                        <ToolHeader title="Step 1: Substitute" />
                        {squareEl}
                        <p className="tool-muted">Each letter or digit becomes its row letter then its column letter in the square.</p>
                        {substitution}
                    </section>
                    {grid && (
                        <>
                            <section className="tool-section">
                                <ToolHeader title="Step 2: Write Under the Keyword" />
                                <p className="tool-muted">The pairs are written in rows of {width} under {keywordName}, splitting pairs across rows. The numbers show the alphabetical order of the keyword's letters (repeated letters go left to right).</p>
                                <Grid grid={grid} />
                            </section>
                            <section className="tool-section">
                                <ToolHeader title="Step 3: Read Off the Columns" />
                                <p className="tool-muted">Each column is read top to bottom, in that numbered order, and joined up to give the ciphertext. This splits every pair between two columns, so the frequency of each square position is hidden.</p>
                                <Columns grid={grid} />
                            </section>
                        </>
                    )}
                </>
            ) : (
                <>
                    {grid && (
                        <>
                            <section className="tool-section">
                                <ToolHeader title="Step 1: Cut Into Columns" />
                                <p className="tool-muted">
                                    The ciphertext has {cleanCipher.length} letters and {keywordName} has {width}, so the grid has {Math.ceil(cleanCipher.length / width)} rows
                                    {cleanCipher.length % width ? `, with only the first ${cleanCipher.length % width} columns reaching the last row` : ''}. That fixes each column's length, so the ciphertext can be cut into columns in the keyword's alphabetical order.
                                </p>
                                <Columns grid={grid} />
                            </section>
                            <section className="tool-section">
                                <ToolHeader title="Step 2: Read the Rows" />
                                <p className="tool-muted">With each column back in its place under {keywordName}, reading the grid row by row gives the letter pairs in their original order.</p>
                                <Grid grid={grid} />
                            </section>
                        </>
                    )}
                    <section className="tool-section">
                        <ToolHeader title={grid ? 'Step 3: Look Up Each Pair' : 'Look Up Each Pair'} />
                        {squareEl}
                        <p className="tool-muted">The first letter of each pair is the row and the second the column.</p>
                        {substitution}
                    </section>
                </>
            )}
            {!grid && pairs && <NoticeBox text="Enter a transposition keyword of at least two letters to see the transposition steps." />}
        </div>
    );
}

export default AdfgvxTool;
