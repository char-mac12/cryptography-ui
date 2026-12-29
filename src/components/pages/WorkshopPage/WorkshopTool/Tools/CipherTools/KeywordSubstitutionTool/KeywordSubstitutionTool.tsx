import '../../Shared/toolLayout.css';
import './KeywordSubstitutionTool.css';
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import CipherModeSelector from '../../../CipherShared/CipherModeSelector/CipherModeSelector';
import CipherTextArea from '../../../CipherShared/CipherTextArea/CipherTextArea';
import KeywordInput from '../../../Shared/KeywordInput/KeywordInput';
import { Link } from 'react-router-dom';
import { useCipherText } from '../../../CipherShared/useCipherText';
import { useHandoff, handoffState } from '../../../../../Shared/handoff';
import { usePersistentState } from '../../../../../Shared/usePersistentState';
import { decryptSubstitution, encryptSubstitution, keywordAlphabet } from '../../../../../../../cryptography/ciphers/substitution';
import SubstitutionSolverPanel from './SubstitutionSolverPanel';

const PLAIN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function KeywordSubstitutionTool() {
    const [keyword, setKeyword] = usePersistentState("keyword-substitution.keyword", "ZEBRAS");
    const alphabet = keywordAlphabet(keyword);
    const { mode, setMode, swap, load, setInput, plaintext, ciphertext } = useCipherText(
        text => encryptSubstitution(text, alphabet),
        text => decryptSubstitution(text, alphabet),
        "keyword-substitution",
    );
    useHandoff("keyword-substitution", handoff => {
        load(handoff.text, "decrypt");
        if (typeof handoff.params?.keyword === "string") setKeyword(handoff.params.keyword);
    });
    const keywordLength = alphabet.length - [...PLAIN].filter(letter => !keyword.toUpperCase().includes(letter)).length;

    return (
        <div className="tool-layout">
            <InfoPanel text="A keyword substitution cipher builds its cipher alphabet from a keyword (repeated letters dropped) followed by the rest of the alphabet. It is easy to remember, but every letter is always replaced by the same letter, so frequency analysis breaks it: the Detector's substitution solver can usually recover the whole alphabet from a paragraph of text." />

            <CipherModeSelector mode={mode} setMode={setMode} />
            <KeywordInput label="Keyword" placeholder="Enter a keyword..." value={keyword} onChange={setKeyword} />

            <section className="tool-section">
                <ToolHeader title="Cipher Alphabet" />
                <div className="substitution-alphabets" tabIndex={0} role="region" aria-label="Plain and cipher alphabets (scrolls sideways)">
                    <table>
                        <tbody>
                            <tr><th scope="row">Plain</th>{[...PLAIN].map(letter => <td key={letter}>{letter}</td>)}</tr>
                            <tr>
                                <th scope="row">Cipher</th>
                                {[...alphabet].map((letter, i) => <td key={letter} className={i < keywordLength ? 'from-keyword' : undefined}>{letter}</td>)}
                            </tr>
                        </tbody>
                    </table>
                </div>
                <p className="tool-muted">Highlighted letters come from the keyword; the rest of the alphabet follows in order.</p>
            </section>

            <CipherTextArea mode={mode} plaintext={plaintext} setPlaintext={setInput} ciphertext={ciphertext} setCiphertext={setInput} onSwap={swap} />

            {mode === 'decrypt' && <SubstitutionSolverPanel ciphertext={ciphertext} onUse={setKeyword} />}

            {ciphertext.trim() && (
                <p className="tool-muted">
                    Lost the keyword? <Link to="/detector" state={handoffState('detector', ciphertext)}>Try the Detector's substitution solver →</Link>
                </p>
            )}
        </div>
    );
}

export default KeywordSubstitutionTool;
