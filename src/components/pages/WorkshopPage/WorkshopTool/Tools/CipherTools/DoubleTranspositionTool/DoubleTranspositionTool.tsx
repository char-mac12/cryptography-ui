import '../../Shared/toolLayout.css';
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import CipherModeSelector from '../../../CipherShared/CipherModeSelector/CipherModeSelector';
import CipherTextArea from '../../../CipherShared/CipherTextArea/CipherTextArea';
import NoticeBox from '../../../Shared/NoticeBox/NoticeBox';
import { useCipherText } from '../../../CipherShared/useCipherText';
import { useHandoff } from '../../../../../Shared/handoff';
import { usePersistentState } from '../../../../../Shared/usePersistentState';
import { normaliseText } from '../../../../../../../cryptography/utils/textNormaliser';
import KeywordInput from '../../../Shared/KeywordInput/KeywordInput';
import { columnOrder, columnarGrid, encryptColumnar } from '../../../../../../../cryptography/ciphers/columnarTransposition';
import { decryptDoubleTransposition, encryptDoubleTransposition } from '../../../../../../../cryptography/ciphers/doubleTransposition';
import '../ColumnarTool/ColumnarTool.css';

/** One pass: the text written in rows under the keyword, with the column reading order. */
function Grid({ title, text, keyword }: { title: string; text: string; keyword: string }) {
    const key = normaliseText(keyword);
    const order = columnOrder(key);
    const rank = new Array<number>(order.length);
    order.forEach((column, position) => { rank[column] = position + 1; });
    const allRows = columnarGrid(text, key.length);
    const rows = allRows.slice(0, 10);
    return (
        <section className="tool-section">
            <ToolHeader title={title} />
            <div className="tool-table-wrap columnar-grid-wrap" tabIndex={0} role="region" aria-label="Transposition grid (scrolls sideways on small screens)">
                <table className="tool-table columnar-grid">
                    <thead>
                        <tr>{[...key].map((char, column) => <th key={column}>{char}</th>)}</tr>
                        <tr className="columnar-order">{rank.map((position, column) => <th key={column}>{position}</th>)}</tr>
                    </thead>
                    <tbody>
                        {rows.map((row, rowIndex) => (
                            <tr key={rowIndex}>{[...key].map((_, column) => <td key={column}>{row[column] ?? ''}</td>)}</tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <p className="tool-muted">
                Read the columns in order {order.map(column => key[column]).join(' → ')}: {encryptColumnar(text, key) || '…'}
                {allRows.length > 10 && ' (only the first 10 rows are shown)'}
            </p>
        </section>
    );
}

function DoubleTranspositionTool() {
    const [firstKey, setFirstKey] = usePersistentState("double-transposition.key1", "ZEBRAS");
    const [secondKey, setSecondKey] = usePersistentState("double-transposition.key2", "STRIPE");
    const valid = normaliseText(firstKey).length >= 2 && normaliseText(secondKey).length >= 2;
    const { mode, setMode, swap, load, setInput, plaintext, ciphertext } = useCipherText(
        text => valid ? encryptDoubleTransposition(text, firstKey, secondKey) : normaliseText(text),
        text => valid ? decryptDoubleTransposition(text, firstKey, secondKey) : normaliseText(text),
        "double-transposition",
    );
    useHandoff("double-transposition", handoff => {
        load(handoff.text, "decrypt");
        if (typeof handoff.params?.keyword === "string") setFirstKey(handoff.params.keyword);
        if (typeof handoff.params?.keyword2 === "string") setSecondKey(handoff.params.keyword2);
    });
    const afterFirst = valid ? encryptColumnar(plaintext, firstKey) : '';

    return (
        <div className="tool-layout">
            <InfoPanel text="Double transposition is a columnar transposition done twice, with two keywords. After one pass, each column still holds letters that sat next to each other in rows, and a codebreaker can slide columns side by side until words appear. The second pass scatters those pairs. It needs only pencil and paper, so Allied agents of SOE and the Resistance relied on it during the Second World War, and it stayed in use into the Cold War." />

            <CipherModeSelector mode={mode} setMode={setMode} />
            <div className="tool-settings">
                <KeywordInput label="First keyword" placeholder="e.g. ZEBRAS" value={firstKey} onChange={setFirstKey} />
                <KeywordInput label="Second keyword" placeholder="e.g. STRIPE" value={secondKey} onChange={setSecondKey} />
            </div>

            <CipherTextArea mode={mode} plaintext={plaintext} setPlaintext={setInput} ciphertext={ciphertext} setCiphertext={setInput} onSwap={swap} />

            {!valid && <NoticeBox text="Enter two keywords of at least two letters each." />}

            {valid && normaliseText(plaintext).length > 0 ? (
                <>
                    <Grid title="First Pass" text={plaintext} keyword={firstKey} />
                    <Grid title="Second Pass" text={afterFirst} keyword={secondKey} />
                </>
            ) : valid && <p className="tool-muted">Enter a message to see both grids.</p>}
        </div>
    );
}

export default DoubleTranspositionTool;
