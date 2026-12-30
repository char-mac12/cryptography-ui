import '../../Shared/toolLayout.css';
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import EncodingModeSelector from '../../../EncodingShared/EncodingModeSelector/EncodingModeSelector';
import EncodingTextArea from '../../../EncodingShared/EncodingTextArea/EncodingTextArea';
import NoticeBox from '../../../Shared/NoticeBox/NoticeBox';
import { useEncoding } from '../../../EncodingShared/useEncoding';
import { ITA2_FIGURES, ITA2_LETTERS, baudotSymbols, baudotToText, textToBaudot } from '../../../../../../../cryptography/encodings/baudot';
import './BaudotTool.css';

const FIGURE_FOR_CODE = Object.fromEntries(Object.entries(ITA2_FIGURES).map(([figure, code]) => [code, figure]));

/** One row of paper tape: five hole positions, with the small sprocket hole between 2 and 3. */
function TapeRow({ code, label, shift }: { code: string; label: string; shift?: boolean }) {
    const holes = [...code];
    return (
        <div className={`tape-row${shift ? ' shift' : ''}`}>
            <span className="tape-holes" role="img" aria-label={`${label}: ${code}`}>
                {holes.slice(0, 2).map((bit, i) => <span key={i} className={bit === '1' ? 'hole' : ''} />)}
                <span className="sprocket" />
                {holes.slice(2).map((bit, i) => <span key={i + 2} className={bit === '1' ? 'hole' : ''} />)}
            </span>
            <span className="tape-code" aria-hidden="true">{code}</span>
            <span className="tape-label" aria-hidden="true">{label}</span>
        </div>
    );
}

function BaudotTool() {
    const { mode, input, setInput, output, plain, swap, changeMode } = useEncoding("baudot", textToBaudot, baudotToText);
    const symbols = baudotSymbols(plain).slice(0, 40);

    return (
        <div className="tool-layout">
            <InfoPanel text="Émile Baudot's 1870s telegraph code, refined by Donald Murray and standardised as ITA2, sent every character as five on-or-off signals, punched as holes across paper tape. Five bits give only 32 codes, too few for letters and digits, so two shift codes switch sets: LTRS for letters and FIGS for figures, where the same code means something else (Q is 1, W is 2). Teleprinters used it for decades, and it was the code the German Lorenz cipher scrambled." />

            <EncodingModeSelector mode={mode} setMode={changeMode} />

            <EncodingTextArea mode={mode} input={input} output={output} setInput={setInput} onSwap={swap} />

            <NoticeBox text="Codes are groups of five bits, 1 for a hole. Characters with no ITA2 code are left out, and text decodes in capitals." />

            <section className="tool-section">
                <ToolHeader title="Paper Tape" />
                {symbols.length === 0 ? (
                    <p className="tool-muted">Enter some text to punch it onto tape.</p>
                ) : (
                    <div className="tape">
                        {symbols.map((symbol, index) => (
                            <TapeRow key={index} code={symbol.code} shift={symbol.shift} label={symbol.char === ' ' ? 'space' : symbol.char === '\n' ? 'line feed' : symbol.char} />
                        ))}
                    </div>
                )}
            </section>

            <section className="tool-section">
                <ToolHeader title="Letters and Figures" />
                <div className="tool-table-wrap" tabIndex={0} role="region" aria-label="Baudot codes (scrolls sideways on small screens)">
                    <table className="tool-table">
                        <thead>
                            <tr><th>Code</th><th>Letters</th><th>Figures</th></tr>
                        </thead>
                        <tbody>
                            {Object.entries(ITA2_LETTERS).map(([letter, code]) => (
                                <tr key={letter}>
                                    <td>{code}</td>
                                    <td>{letter}</td>
                                    <td>{FIGURE_FOR_CODE[code] ?? <span className="tool-muted">–</span>}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}

export default BaudotTool;
