import '../../Shared/toolLayout.css';
import './BifidTool.css';
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import CipherModeSelector from '../../../CipherShared/CipherModeSelector/CipherModeSelector';
import CipherTextArea from '../../../CipherShared/CipherTextArea/CipherTextArea';
import CipherParameter from '../../../CipherShared/CipherParameter/CipherParameter';
import KeywordInput from '../../../Shared/KeywordInput/KeywordInput';
import LetterSquare from '../../Shared/LetterSquare/LetterSquare';
import { useCipherText } from '../../../CipherShared/useCipherText';
import { useHandoff } from '../../../../../Shared/handoff';
import { usePersistentState } from '../../../../../Shared/usePersistentState';
import { decryptBifid, encryptBifid } from '../../../../../../../cryptography/ciphers/bifid';
import { generatePolybiusSquare } from '../../../../../../../cryptography/encodings/polybius';

function BifidTool() {
    const [keyword, setKeyword] = usePersistentState("bifid.keyword", "KEYWORD");
    const [period, setPeriod] = usePersistentState("bifid.period", 5);
    const { mode, setMode, swap, load, setInput, plaintext, ciphertext } = useCipherText(
        text => encryptBifid(text, keyword, period),
        text => decryptBifid(text, keyword, period),
        "bifid",
    );
    useHandoff("bifid", handoff => {
        load(handoff.text, "decrypt");
        if (typeof handoff.params?.keyword === "string") setKeyword(handoff.params.keyword);
    });

    const square = generatePolybiusSquare(keyword);
    const position = new Map<string, [number, number]>();
    square.forEach((row, r) => row.forEach((letter, c) => position.set(letter, [r, c])));
    const plainLetters = plaintext.toUpperCase().replace(/J/g, 'I').replace(/[^A-Z]/g, '');
    const block = plainLetters.slice(0, period > 0 ? period : 12);
    const rows = [...block].map(char => position.get(char)![0] + 1);
    const columns = [...block].map(char => position.get(char)![1] + 1);
    const combined = [...rows, ...columns];
    const pairs = Array.from({ length: block.length }, (_, i) => [combined[2 * i], combined[2 * i + 1]]);
    const blockResult = encryptBifid(block, keyword, 0);

    return (
        <div className="tool-layout">
            <InfoPanel text="Félix Delastelle's bifid cipher (1895) writes each letter as its row and column in a keyed Polybius square, then mixes the coordinates of neighbouring letters before turning them back into letters. Each ciphertext letter depends on two plaintext letters, which spreads the frequency patterns. Combining substitution with this mixing, called fractionation, is an idea modern ciphers still use." />

            <CipherModeSelector mode={mode} setMode={setMode} />
            <div className="tool-settings">
                <KeywordInput label="Keyword" placeholder="Enter a keyword..." value={keyword} onChange={setKeyword} />
                <CipherParameter name="Period (0 = whole message)" value={period} min={0} max={20} onChange={value => setPeriod(Math.max(0, Math.min(20, Number(value) || 0)))} />
            </div>

            <CipherTextArea mode={mode} plaintext={plaintext} setPlaintext={setInput} ciphertext={ciphertext} setCiphertext={setInput} onSwap={swap} />

            <section className="tool-section">
                <ToolHeader title="How the First Block Is Mixed" />
                <div className="bifid-layout">
                    <LetterSquare rows={square} labels="12345" caption="Keyed Polybius square (I and J share a cell)" />
                    {block && (
                        <table className="bifid-steps">
                            <tbody>
                                <tr><th scope="row">Letters</th>{[...block].map((char, i) => <td key={i}>{char}</td>)}</tr>
                                <tr><th scope="row">Rows</th>{rows.map((n, i) => <td key={i}>{n}</td>)}</tr>
                                <tr><th scope="row">Columns</th>{columns.map((n, i) => <td key={i}>{n}</td>)}</tr>
                                <tr className="bifid-pairs"><th scope="row">Pairs</th>{pairs.map(([r, c], i) => <td key={i}>{r}{c}</td>)}</tr>
                                <tr><th scope="row">Result</th>{[...blockResult].map((char, i) => <td key={i}>{char}</td>)}</tr>
                            </tbody>
                        </table>
                    )}
                </div>
                <p className="tool-muted">Write the row numbers, then the column numbers, as one line; read it back two digits at a time (row, column) to get the new letters.</p>
            </section>
        </div>
    );
}

export default BifidTool;
