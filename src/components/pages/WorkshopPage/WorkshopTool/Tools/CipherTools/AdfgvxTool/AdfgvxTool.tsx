import '../../Shared/toolLayout.css';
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
import { ADFGVX_DEFAULT_SQUARE, adfgvxSubstitute, decryptAdfgvx, encryptAdfgvx } from '../../../../../../../cryptography/ciphers/adfgvx';

const ALL = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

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

    const rows = Array.from({ length: 6 }, (_, r) => [...square.slice(r * 6, r * 6 + 6)]);
    const substituted = adfgvxSubstitute(plaintext, square);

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

            <section className="tool-section">
                <ToolHeader title="Step 1: Substitute" />
                <LetterSquare rows={rows} labels="ADFGVX" caption="ADFGVX square" />
                {substituted && (
                    <p className="tool-muted">
                        Each character becomes its row then column: <span className="tool-chip">{substituted.match(/.{1,2}/g)!.slice(0, 30).join(' ')}{substituted.length > 60 ? ' …' : ''}</span>
                    </p>
                )}
            </section>
            {substituted && (
                <section className="tool-section">
                    <ToolHeader title="Step 2: Transpose" />
                    <p className="tool-muted">Those letters are written in rows under {keyword.toUpperCase() || 'the keyword'} and read off a column at a time, in the alphabetical order of the keyword's letters (see the Columnar Transposition tool).</p>
                </section>
            )}
        </div>
    );
}

export default AdfgvxTool;
