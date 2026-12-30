import '../../Shared/toolLayout.css';
import './BookCipherTool.css';
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import ToolTextArea from '../../../../../Shared/ToolTextArea/ToolTextArea';
import TextBox from '../../../../../Shared/ToolTextArea/TextBox/TextBox';
import CipherModeSelector from '../../../CipherShared/CipherModeSelector/CipherModeSelector';
import NoticeBox from '../../../Shared/NoticeBox/NoticeBox';
import { useHandoff } from '../../../../../Shared/handoff';
import { usePersistentState } from '../../../../../Shared/usePersistentState';
import {
    DECLARATION_OF_INDEPENDENCE,
    decryptBookCipher,
    encryptBookCipher,
    keyTextWords,
} from '../../../../../../../cryptography/ciphers/bookCipher';

const SHOWN_WORDS = 400;

function BookCipherTool() {
    const [mode, setMode] = usePersistentState<'encrypt' | 'decrypt'>("book-cipher.mode", 'encrypt');
    const [input, setInput] = usePersistentState("book-cipher.input", "");
    useHandoff("book-cipher", handoff => {
        setMode("decrypt");
        setInput(handoff.text);
    });
    const [keyText, setKeyText] = usePersistentState("book-cipher.keyText", DECLARATION_OF_INDEPENDENCE);

    const encrypted = mode === 'encrypt' ? encryptBookCipher(input, keyText) : null;
    const output = encrypted ? encrypted.output : decryptBookCipher(input, keyText);
    const numbers = mode === 'encrypt' ? output : input;

    const words = keyTextWords(keyText);
    const used = new Set(numbers.split(/[\s,]+/).filter(token => /^\d+$/.test(token)).map(Number));

    const handleSwap = () => {
        setInput(output);
        setMode(current => current === 'encrypt' ? 'decrypt' : 'encrypt');
    };

    return (
        <div className="tool-layout">
            <InfoPanel text="In a book cipher, sender and receiver share the same text. Each letter is replaced by the number of a word that starts with it, so a message becomes a list of numbers that means nothing without the book. Here each repeated letter uses a different word where it can, which hides letter frequencies. The famous Beale ciphers use the Declaration of Independence this way; one of the three has been solved." />

            <CipherModeSelector mode={mode} setMode={newMode => { if (newMode !== mode) handleSwap(); }} />

            <ToolTextArea
                inputTitle={mode === 'encrypt' ? 'Plaintext' : 'Word numbers'}
                outputTitle={mode === 'encrypt' ? 'Word numbers' : 'Plaintext'}
                inputText={input}
                outputText={output}
                inputPlaceholder={mode === 'encrypt' ? 'Enter your message...' : 'Enter numbers separated by spaces...'}
                onInputChange={setInput}
                onSwap={handleSwap}
            />

            {encrypted && encrypted.missingLetters.length > 0 && (
                <NoticeBox text={`No word in the key text starts with ${encrypted.missingLetters.join(', ')}, so ${encrypted.missingLetters.length === 1 ? 'it is' : 'they are'} shown as ?. Use a longer key text.`} />
            )}

            <section className="tool-section">
                <ToolHeader title="Key Text" />
                <TextBox title={`Shared text (${words.length} words)`} value={keyText} placeholder="Paste the shared book or passage..." onChange={setKeyText} />
                <button type="button" className="tool-button book-reset" onClick={() => setKeyText(DECLARATION_OF_INDEPENDENCE)}>
                    Use the Declaration of Independence
                </button>
            </section>

            <section className="tool-section">
                <ToolHeader title="Numbered Words" />
                <p className="tool-muted">Words used by the current message are highlighted.</p>
                <div className="book-words" tabIndex={0} role="region" aria-label="Numbered words of the key text (scrolls sideways on small screens)">
                    {words.slice(0, SHOWN_WORDS).map((word, index) => (
                        <span key={index} className={used.has(index + 1) ? 'book-word used' : 'book-word'}>
                            <sup>{index + 1}</sup>{word}
                        </span>
                    ))}
                    {words.length > SHOWN_WORDS && <span className="tool-muted">… and {words.length - SHOWN_WORDS} more</span>}
                </div>
            </section>
        </div>
    );
}

export default BookCipherTool;
