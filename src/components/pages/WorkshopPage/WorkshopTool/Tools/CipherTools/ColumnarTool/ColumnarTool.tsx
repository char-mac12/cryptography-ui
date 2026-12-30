import '../../Shared/toolLayout.css';
import './ColumnarTool.css';
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import ToolTextArea from '../../../../../Shared/ToolTextArea/ToolTextArea';
import ColumnarSolverPanel from './ColumnarSolverPanel';
import CipherModeSelector from '../../../CipherShared/CipherModeSelector/CipherModeSelector';
import KeywordInput from '../../../Shared/KeywordInput/KeywordInput';
import NoticeBox from '../../../Shared/NoticeBox/NoticeBox';
import { columnOrder, columnarGrid, decryptColumnar, encryptColumnar } from '../../../../../../../cryptography/ciphers/columnarTransposition';
import { useHandoff } from '../../../../../Shared/handoff';
import { usePersistentState } from '../../../../../Shared/usePersistentState';
import { normaliseText } from '../../../../../../../cryptography/utils/textNormaliser';

function ColumnarTool() {
    const [mode, setMode] = usePersistentState<'encrypt' | 'decrypt'>("columnar-transposition.mode", 'encrypt');
    const [keyword, setKeyword] = usePersistentState("columnar-transposition.keyword", "ZEBRAS");
    const [input, setInput] = usePersistentState("columnar-transposition.input", "");
    useHandoff("columnar-transposition", handoff => {
        setMode("decrypt");
        setInput(handoff.text);
        if (typeof handoff.params?.keyword === "string") setKeyword(handoff.params.keyword);
    });

    const key = normaliseText(keyword);
    const validKey = key.length >= 2;
    const output = validKey
        ? (mode === 'encrypt' ? encryptColumnar(input, key) : decryptColumnar(input, key))
        : '';
    const plaintext = mode === 'encrypt' ? input : output;

    const order = columnOrder(key);
    const rank = new Array<number>(order.length);
    order.forEach((column, position) => { rank[column] = position + 1; });
    const rows = validKey ? columnarGrid(plaintext, key.length).slice(0, 12) : [];

    const handleSwap = () => {
        setInput(output);
        setMode(current => current === 'encrypt' ? 'decrypt' : 'encrypt');
    };

    return (
        <div className="tool-layout">
            <InfoPanel text="A columnar transposition keeps every letter but scrambles their order. The message is written in rows under a keyword, then each column is read top to bottom, taking the columns in the alphabetical order of the keyword's letters. Because the letters themselves don't change, the ciphertext has exactly the letter frequencies of English." />

            <div className="tool-settings">
                <CipherModeSelector mode={mode} setMode={newMode => { if (newMode !== mode) handleSwap(); }} />
                <KeywordInput label="Keyword" placeholder="e.g. ZEBRAS" value={keyword} onChange={setKeyword} />
            </div>

            <ToolTextArea
                inputTitle={mode === 'encrypt' ? 'Plaintext' : 'Ciphertext'}
                outputTitle={mode === 'encrypt' ? 'Ciphertext' : 'Plaintext'}
                inputText={input}
                outputText={output}
                onInputChange={setInput}
                onSwap={handleSwap}
            />

            {!validKey && <NoticeBox text="Enter a keyword of at least two letters." />}

            {mode === 'decrypt' && <ColumnarSolverPanel ciphertext={input} onUse={setKeyword} />}

            <section className="tool-section">
                <ToolHeader title="The Grid" />
                {rows.length === 0 ? (
                    <p className="tool-muted">Enter a message to see it written under the keyword.</p>
                ) : (
                    <>
                        <div className="tool-table-wrap columnar-grid-wrap" tabIndex={0} role="region" aria-label="Columnar grid (scrolls sideways on small screens)">
                            <table className="tool-table columnar-grid">
                                <thead>
                                    <tr>{key.split('').map((char, column) => <th key={column}>{char}</th>)}</tr>
                                    <tr className="columnar-order">{rank.map((position, column) => <th key={column}>{position}</th>)}</tr>
                                </thead>
                                <tbody>
                                    {rows.map((row, rowIndex) => (
                                        <tr key={rowIndex}>
                                            {key.split('').map((_, column) => <td key={column}>{row[column] ?? ''}</td>)}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <p className="tool-muted">
                            Columns are read in the numbered order: {order.map(column => key[column]).join(' → ')}.
                            {columnarGrid(plaintext, key.length).length > 12 && ' Only the first 12 rows are shown.'}
                        </p>
                    </>
                )}
            </section>
        </div>
    );
}

export default ColumnarTool;
