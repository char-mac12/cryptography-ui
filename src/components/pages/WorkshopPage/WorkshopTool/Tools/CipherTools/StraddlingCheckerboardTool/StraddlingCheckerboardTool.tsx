import '../../Shared/toolLayout.css';
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import CipherModeSelector from '../../../CipherShared/CipherModeSelector/CipherModeSelector';
import CipherTextArea from '../../../CipherShared/CipherTextArea/CipherTextArea';
import NoticeBox from '../../../Shared/NoticeBox/NoticeBox';
import { useCipherText } from '../../../CipherShared/useCipherText';
import { useHandoff } from '../../../../../Shared/handoff';
import { usePersistentState } from '../../../../../Shared/usePersistentState';
import KeywordInput from '../../../Shared/KeywordInput/KeywordInput';
import ParameterSelect from '../../../Shared/ParameterSelect/ParameterSelect';
import {
    DEFAULT_TOP_ROW_KEY, buildCheckerboard, checkerboardSymbols, decryptCheckerboard, encryptCheckerboard,
} from '../../../../../../../cryptography/ciphers/straddlingCheckerboard';
import './StraddlingCheckerboardTool.css';

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

function StraddlingCheckerboardTool() {
    const [topKey, setTopKey] = usePersistentState("straddling-checkerboard.key", DEFAULT_TOP_ROW_KEY);
    const [blanks, setBlanks] = usePersistentState("straddling-checkerboard.blanks", "2,6");
    const [numericKey, setNumericKey] = usePersistentState("straddling-checkerboard.number", "");
    const blankPair = blanks.split(',').map(Number) as [number, number];
    const board = buildCheckerboard(topKey, blankPair);

    const { mode, setMode, swap, load, setInput, plaintext, ciphertext } = useCipherText(
        text => encryptCheckerboard(text, board, numericKey),
        text => decryptCheckerboard(text, board, numericKey),
        "straddling-checkerboard",
    );
    useHandoff("straddling-checkerboard", handoff => load(handoff.text, "decrypt"));

    const symbols = checkerboardSymbols(plaintext, board).slice(0, 40);
    const used = new Set(symbols.map(s => s.symbol));
    const digits = symbols.map(s => s.code).join('');
    const key = numericKey.replace(/\D/g, '');
    const keyed = key ? encryptCheckerboard(plaintext, board, key).replace(/ /g, '').slice(0, digits.length) : '';

    return (
        <div className="tool-layout">
            <InfoPanel text="A straddling checkerboard turns letters into digits, giving the eight commonest letters a single digit and the rest two, which keeps messages short. The top row has two blank columns, and their digits start the two-digit codes, so a 2 or a 6 always means 'read one more digit'. On its own it's a substitution, but Soviet agents then added a secret number to the digits without carrying. That was the VIC cipher, which the FBI couldn't break until the spy who used it defected in 1957." />

            <CipherModeSelector mode={mode} setMode={setMode} />
            <div className="tool-settings">
                <KeywordInput label="Top row keyword" placeholder="e.g. ETAONRIS" value={topKey} onChange={setTopKey} />
                <ParameterSelect
                    name="Blank columns"
                    value={blanks}
                    options={['2,6', '0,9', '3,7', '1,5', '4,8'].map(pair => ({ value: pair, label: pair.replace(',', ' and ') }))}
                    onChange={setBlanks}
                />
                <KeywordInput label="Number to add (optional)" placeholder="e.g. 1945" value={numericKey} onChange={value => setNumericKey(value.replace(/\D/g, ''))} />
            </div>

            <CipherTextArea mode={mode} plaintext={plaintext} setPlaintext={setInput} ciphertext={ciphertext} setCiphertext={setInput} onSwap={swap} />

            <NoticeBox text="Letters and full stops are encoded; digits and other punctuation are left out. The output is grouped in fives, as it would be sent." />

            <section className="tool-section">
                <ToolHeader title="The Checkerboard" />
                <div className="tool-table-wrap" tabIndex={0} role="region" aria-label="Checkerboard (scrolls sideways on small screens)">
                    <table className="tool-table checkerboard">
                        <thead>
                            <tr><th aria-label="Row" />{DIGITS.map(d => <th key={d}>{d}</th>)}</tr>
                        </thead>
                        <tbody>
                            <tr>
                                <th />
                                {board.top.map((letter, d) => <td key={d} className={letter === null ? 'blank' : used.has(letter) ? 'used' : ''}>{letter ?? ''}</td>)}
                            </tr>
                            {board.rows.map(row => (
                                <tr key={row.digit}>
                                    <th>{row.digit}</th>
                                    {row.cells.map((symbol, d) => <td key={d} className={used.has(symbol) ? 'used' : ''}>{symbol}</td>)}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p className="tool-muted">Top-row letters are one digit (their column). Letters in the lower rows are two: the row's digit, then the column.</p>
            </section>

            <section className="tool-section">
                <ToolHeader title="Letters to Digits" />
                {symbols.length === 0 ? (
                    <p className="tool-muted">Enter a message to see each letter's digits.</p>
                ) : (
                    <>
                        <div className="tool-card-grid">
                            {symbols.map((s, i) => (
                                <div className="tool-card" key={i}>
                                    <strong>{s.symbol}</strong>
                                    <span>{s.code}</span>
                                </div>
                            ))}
                        </div>
                        {key && (
                            <div className="checkerboard-sum" aria-label="Adding the number">
                                <span>Digits</span><code>{digits}</code>
                                <span>+ Number</span><code>{key.repeat(Math.ceil(digits.length / key.length)).slice(0, digits.length)}</code>
                                <span>= Sent</span><code>{keyed}</code>
                            </div>
                        )}
                    </>
                )}
            </section>
        </div>
    );
}

export default StraddlingCheckerboardTool;
