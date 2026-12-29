import '../../Shared/toolLayout.css';
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import CipherModeSelector from '../../../CipherShared/CipherModeSelector/CipherModeSelector';
import CipherTextArea from '../../../CipherShared/CipherTextArea/CipherTextArea';
import KeywordInput from '../../../Shared/KeywordInput/KeywordInput';
import NoticeBox from '../../../Shared/NoticeBox/NoticeBox';
import { useCipherText } from '../../../CipherShared/useCipherText';
import { useHandoff } from '../../../../../Shared/handoff';
import { usePersistentState } from '../../../../../Shared/usePersistentState';
import { normaliseText } from '../../../../../../../cryptography/utils/textNormaliser';
import ParameterSelect from '../../../Shared/ParameterSelect/ParameterSelect';
import { useState } from 'react';
import { decryptTurningGrille, encryptTurningGrille, grilleGrids, grilleHoles, grilleSteps } from '../../../../../../../cryptography/ciphers/turningGrille';
import './TurningGrilleTool.css';

const TURNS = [0, 1, 2, 3];

function TurningGrilleTool() {
    const [keyword, setKeyword] = usePersistentState("turning-grille.keyword", "FLEISSNER");
    const [size, setSize] = usePersistentState("turning-grille.size", "6");
    const [turn, setTurn] = useState(0);
    const n = Number(size);
    const { mode, setMode, swap, load, setInput, plaintext, ciphertext } = useCipherText(
        text => encryptTurningGrille(text, keyword, n),
        text => decryptTurningGrille(text, keyword, n),
        "turning-grille",
    );
    useHandoff("turning-grille", handoff => {
        load(handoff.text, "decrypt");
        if (typeof handoff.params?.keyword === "string") setKeyword(handoff.params.keyword);
    });

    const steps = grilleSteps(grilleHoles(keyword, n), n);
    const step = new Map<string, number>();
    steps.forEach((cells, t) => cells.forEach(([r, c]) => step.set(`${r},${c}`, t)));
    const grids = grilleGrids(plaintext, keyword, n);
    const grid = grids[0];
    const hasText = normaliseText(plaintext).length > 0;

    return (
        <div className="tool-layout">
            <InfoPanel text="A turning grille is a square card with holes cut in it, laid over a grid. You write the message through the holes, turn the card a quarter turn, write more, and repeat until all four turns have filled every square; then you read the grid row by row. The holes are chosen so no square is uncovered twice. The Austrian colonel Eduard Fleissner von Wostrowitz described it in 1881, and the German army used it briefly in 1916. Like any transposition, it keeps English letter counts, which gives it away." />

            <CipherModeSelector mode={mode} setMode={setMode} />
            <div className="tool-settings">
                <KeywordInput label="Keyword (picks the holes)" placeholder="e.g. FLEISSNER" value={keyword} onChange={setKeyword} />
                <ParameterSelect name="Grid size" value={size} options={['4', '6', '8'].map(v => ({ value: v, label: `${v} × ${v} (${Number(v) ** 2} letters)` }))} onChange={value => { setSize(value); setTurn(0); }} />
            </div>

            <CipherTextArea mode={mode} plaintext={plaintext} setPlaintext={setInput} ciphertext={ciphertext} setCiphertext={setInput} onSwap={swap} />

            <NoticeBox text={`Each grid holds ${n * n} letters. Short messages are padded with X to fill the grid, and longer ones use several grids.`} />

            <section className="tool-section">
                <ToolHeader title="The Grille" />
                <div className="grille-turns" role="group" aria-label="Turn">
                    {TURNS.map(t => (
                        <button key={t} type="button" className={`tool-button${turn === t ? ' selected' : ''}`} aria-pressed={turn === t} onClick={() => setTurn(t)}>
                            {t === 0 ? 'Start' : `Turn ${t} (${t * 90}°)`}
                        </button>
                    ))}
                </div>
                <div className="grille-board" style={{ gridTemplateColumns: `repeat(${n}, 2.2rem)` }} role="img" aria-label={`${n} by ${n} grid with the holes for turn ${turn + 1} highlighted`}>
                    {grid.flatMap((row, r) => row.map((letter, c) => {
                        const when = step.get(`${r},${c}`) ?? 0;
                        const state = when === turn ? 'hole' : when < turn ? 'written' : 'covered';
                        return <span key={`${r},${c}`} className={`grille-cell ${state}`}>{hasText && when <= turn ? letter : ''}</span>;
                    }))}
                </div>
                <p className="tool-muted">
                    {hasText
                        ? `Highlighted squares are the holes at this turn; their letters go in left to right, top to bottom. ${turn < 3 ? 'Turn the grille to fill more.' : 'After the last turn, read the grid row by row.'}`
                        : 'The highlighted squares are the holes at this turn. Enter a message to watch it fill in.'}
                    {grids.length > 1 && ` This message fills ${grids.length} grids; the first is shown.`}
                </p>
            </section>
        </div>
    );
}

export default TurningGrilleTool;
