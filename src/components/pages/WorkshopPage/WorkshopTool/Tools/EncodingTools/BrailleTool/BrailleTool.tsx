import '../../Shared/toolLayout.css';
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import EncodingModeSelector from '../../../EncodingShared/EncodingModeSelector/EncodingModeSelector';
import EncodingTextArea from '../../../EncodingShared/EncodingTextArea/EncodingTextArea';
import NoticeBox from '../../../Shared/NoticeBox/NoticeBox';
import { useEncoding } from '../../../EncodingShared/useEncoding';
import { BRAILLE_LETTERS, brailleToText, cellToDots, readBraille, textToBraille } from '../../../../../../../cryptography/encodings/braille';
import './BrailleTool.css';

/** A cell drawn as its six dots, raised ones filled. */
function BrailleCell({ cell, label }: { cell: string; label: string }) {
    const raised = new Set(cellToDots(cell));
    return (
        <div className="braille-cell" role="img" aria-label={`${label}: dots ${[...raised].join(', ') || 'none'}`}>
            <span className="braille-dots" aria-hidden="true">
                {[1, 4, 2, 5, 3, 6].map(dot => <span key={dot} className={raised.has(dot) ? 'raised' : ''} />)}
            </span>
            <span className="braille-label" aria-hidden="true">{label}</span>
        </div>
    );
}

function BrailleTool() {
    const { mode, input, setInput, output, swap, changeMode } = useEncoding("braille", textToBraille, brailleToText);
    const braille = mode === 'encode' ? output : input;
    const cells = readBraille(braille).filter(reading => reading.meaning !== 'new line').slice(0, 48);

    return (
        <div className="tool-layout">
            <InfoPanel text="Braille is a tactile writing system invented by Louis Braille in 1824, at fifteen, adapting a French army system for reading orders in the dark. Each character is a cell of six dots in two columns of three, numbered 1–3 down the left and 4–6 down the right; raising different dots makes 63 patterns. This tool writes Grade 1 (uncontracted) English Braille. A number sign (dots 3, 4, 5, 6) turns the letters A–J into the digits 1–0." />

            <EncodingModeSelector mode={mode} setMode={changeMode} />

            <EncodingTextArea mode={mode} input={input} output={output} setInput={setInput} onSwap={swap} />

            <NoticeBox text="Grade 1 Braille has no capital letters unless a capital sign is added, so decoded text comes out in lowercase." />

            <section className="tool-section">
                <ToolHeader title="Cells" />
                {cells.length === 0 ? (
                    <p className="tool-muted">Enter some text to see each Braille cell.</p>
                ) : (
                    <div className="braille-row">
                        {cells.map((reading, index) => (
                            <BrailleCell
                                key={index}
                                cell={reading.cell === ' ' ? '\u2800' : reading.cell}
                                label={reading.meaning === 'number sign' ? '#' : reading.meaning === 'space' ? '␣' : reading.meaning || '?'}
                            />
                        ))}
                    </div>
                )}
            </section>

            <section className="tool-section">
                <ToolHeader title="Alphabet" />
                <div className="braille-row">
                    {Object.entries(BRAILLE_LETTERS).map(([letter, cell]) => <BrailleCell key={letter} cell={cell} label={letter} />)}
                </div>
            </section>
        </div>
    );
}

export default BrailleTool;
