import '../../Shared/toolLayout.css';
import './HillTool.css';
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import CipherModeSelector from '../../../CipherShared/CipherModeSelector/CipherModeSelector';
import CipherTextArea from '../../../CipherShared/CipherTextArea/CipherTextArea';
import KeywordInput from '../../../Shared/KeywordInput/KeywordInput';
import NoticeBox from '../../../Shared/NoticeBox/NoticeBox';
import { useCipherText } from '../../../CipherShared/useCipherText';
import HillCrackPanel from './HillCrackPanel';
import { useHandoff } from '../../../../../Shared/handoff';
import { usePersistentState } from '../../../../../Shared/usePersistentState';
import { decryptHill, encryptHill, hillKeyMatrix, hillKeyProblem, inverseMatrix } from '../../../../../../../cryptography/ciphers/hill';
import { normaliseText } from '../../../../../../../cryptography/utils/textNormaliser';

const letter = (n: number) => String.fromCharCode(65 + n);

function Matrix({ rows, label }: { rows: number[][]; label: string }) {
    return (
        <table className="hill-matrix" aria-label={label}>
            <tbody>
                {rows.map((row, r) => <tr key={r}>{row.map((value, c) => <td key={c}>{value}</td>)}</tr>)}
            </tbody>
        </table>
    );
}

function HillTool() {
    const [key, setKey] = usePersistentState("hill.key", "DDCF");
    const problem = hillKeyProblem(key);
    const { mode, setMode, swap, load, input, setInput, plaintext, ciphertext } = useCipherText(
        text => problem ? text : encryptHill(text, key),
        text => problem ? text : decryptHill(text, key),
        "hill",
    );
    useHandoff("hill", handoff => {
        load(handoff.text, "decrypt");
        if (typeof handoff.params?.keyword === "string") setKey(handoff.params.keyword);
    });

    const matrix = hillKeyMatrix(key);
    const used = matrix && !problem ? (mode === 'encrypt' ? matrix : inverseMatrix(matrix)!) : null;
    const size = matrix?.length ?? 2;
    const source = normaliseText(input);
    const result = normaliseText(mode === 'encrypt' ? ciphertext : plaintext);
    const blocks = used ? Array.from({ length: Math.min(3, Math.ceil(source.length / size)) }, (_, b) => {
        const chunk = source.slice(b * size, b * size + size).padEnd(size, 'X');
        return { chunk, vector: [...chunk].map(char => char.charCodeAt(0) - 65), out: result.slice(b * size, b * size + size) };
    }) : [];

    return (
        <div className="tool-layout">
            <InfoPanel text="Lester Hill's 1929 cipher treats each block of letters as a vector of numbers (A = 0) and multiplies it by a key matrix, mod 26. Every output letter depends on every letter in its block, so single-letter frequencies are hidden. It's linear, though: a few known plaintext blocks are enough to solve for the key with simple algebra." />

            <CipherModeSelector mode={mode} setMode={setMode} />
            <KeywordInput label="Key (4 or 9 letters)" placeholder="e.g. DDCF or GYBNQKURP" value={key} onChange={setKey} />
            {problem && <NoticeBox text={problem} />}

            <CipherTextArea mode={mode} plaintext={plaintext} setPlaintext={setInput} ciphertext={ciphertext} setCiphertext={setInput} onSwap={swap} />

            {mode === 'decrypt' && <HillCrackPanel ciphertext={ciphertext} onUse={setKey} />}

            {used && matrix && (
                <section className="tool-section">
                    <ToolHeader title="The Matrix" />
                    <div className="hill-matrices">
                        <div><span className="tool-muted">Key matrix</span><Matrix rows={matrix} label="Key matrix" /></div>
                        {mode === 'decrypt' && <div><span className="tool-muted">Inverse (mod 26), used to decrypt</span><Matrix rows={used} label="Inverse key matrix" /></div>}
                    </div>
                    {blocks.length > 0 && (
                        <ol className="hill-blocks">
                            {blocks.map((block, b) => (
                                <li key={b}>
                                    <strong>{block.chunk}</strong> = ({block.vector.join(', ')}) →{' '}
                                    ({used.map(row => row.reduce((sum, value, j) => sum + value * block.vector[j], 0)).join(', ')}) mod 26 = ({[...block.out].map(char => char.charCodeAt(0) - 65).join(', ')}) = <strong>{block.out}</strong>
                                </li>
                            ))}
                        </ol>
                    )}
                    <p className="tool-muted">Each output number is a row of the matrix multiplied by the block's numbers, added up, mod 26 ({letter(0)} = 0, {letter(25)} = 25). Short final blocks are padded with X.</p>
                </section>
            )}
        </div>
    );
}

export default HillTool;
