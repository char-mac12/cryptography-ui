import '../../Shared/toolLayout.css';
import './PigpenTool.css';
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import TextBox from '../../../../../Shared/ToolTextArea/TextBox/TextBox';
import CipherModeSelector from '../../../CipherShared/CipherModeSelector/CipherModeSelector';
import NoticeBox from '../../../Shared/NoticeBox/NoticeBox';
import PigpenGlyph from './PigpenGlyph';
import { usePersistentState } from '../../../../../Shared/usePersistentState';
import { PIGPEN_LETTERS, pigpenSymbol } from '../../../../../../../cryptography/ciphers/pigpen';

const KEY_GROUPS = [
    { title: 'A–I', letters: PIGPEN_LETTERS.slice(0, 9) },
    { title: 'J–R (dotted)', letters: PIGPEN_LETTERS.slice(9, 18) },
    { title: 'S–V', letters: PIGPEN_LETTERS.slice(18, 22) },
    { title: 'W–Z (dotted)', letters: PIGPEN_LETTERS.slice(22, 26) },
];

function PigpenTool() {
    const [mode, setMode] = usePersistentState<'encrypt' | 'decrypt'>("pigpen.mode", 'encrypt');
    const [text, setText] = usePersistentState("pigpen.text", "");

    const words = text.toUpperCase().split(/\s+/).filter(Boolean).slice(0, 40);

    return (
        <div className="tool-layout">
            <InfoPanel text="The Pigpen cipher swaps each letter for the shape of the cell it sits in. The alphabet is written into two noughts-and-crosses grids and two X shapes, with dots added in the second grid and second X. It was used by Freemasons in the 1700s to keep their records private, and turns up on gravestones and in puzzles. It hides nothing from anyone who knows the key, but looks mysterious." />

            <CipherModeSelector mode={mode} setMode={setMode} />

            {mode === 'encrypt' ? (
                <TextBox title="Plaintext" value={text} placeholder="Type a message to see it in Pigpen..." onChange={setText} />
            ) : (
                <>
                    <NoticeBox text="Click the symbols in the order they appear in the message to decrypt it." />
                    <div className="pigpen-keyboard" role="group" aria-label="Pigpen keyboard">
                        {PIGPEN_LETTERS.map(letter => (
                            <button key={letter} type="button" onClick={() => setText(current => current + letter)} aria-label={`Add ${letter}`}>
                                <PigpenGlyph symbol={pigpenSymbol(letter)!} size={34} />
                            </button>
                        ))}
                        <button type="button" className="pigpen-key-wide" onClick={() => setText(current => current + ' ')}>Space</button>
                        <button type="button" className="pigpen-key-wide" onClick={() => setText(current => current.slice(0, -1))}>Delete</button>
                        <button type="button" className="pigpen-key-wide" onClick={() => setText('')}>Clear</button>
                    </div>
                    <TextBox title="Decrypted text" value={text} placeholder="Letters appear here as you click..." onChange={setText} />
                </>
            )}

            <section className="tool-section">
                <ToolHeader title={mode === 'encrypt' ? 'Ciphertext' : 'Message So Far'} />
                {words.length === 0 ? (
                    <p className="tool-muted">{mode === 'encrypt' ? 'Type a message above.' : 'Click the symbols above.'}</p>
                ) : (
                    <div className="pigpen-message" aria-label="Pigpen ciphertext">
                        {words.map((word, wordIndex) => (
                            <div className="pigpen-word" key={wordIndex}>
                                {Array.from(word).map((char, index) => {
                                    const symbol = pigpenSymbol(char);
                                    return symbol
                                        ? <PigpenGlyph key={index} symbol={symbol} size={36} />
                                        : <span key={index} className="pigpen-other">{char}</span>;
                                })}
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <section className="tool-section">
                <ToolHeader title="The Key" />
                <div className="pigpen-key">
                    {KEY_GROUPS.map(group => (
                        <div className="pigpen-key-group" key={group.title}>
                            <span className="tool-muted">{group.title}</span>
                            <div className={group.letters.length === 9 ? 'pigpen-key-grid' : 'pigpen-key-x'}>
                                {group.letters.map(letter => (
                                    <div className="tool-card" key={letter}>
                                        <PigpenGlyph symbol={pigpenSymbol(letter)!} size={32} />
                                        <strong>{letter}</strong>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}

export default PigpenTool;
