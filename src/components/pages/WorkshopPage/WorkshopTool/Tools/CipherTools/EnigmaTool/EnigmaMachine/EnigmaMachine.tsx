import type { SignalPath } from '../../../../../../../../cryptography/ciphers/enigma';
import './EnigmaMachine.css';

type Props = {
    /** The last key press, or undefined before any. */
    path: SignalPath | undefined;
    /** Window letters before that key press (left to right). */
    windowsBefore: string;
    /** Called when an on-screen key is pressed. */
    onKey: (letter: string) => void;
};

// The Enigma I keyboard and lampboard layout.
const ROWS = ['QWERTZUIO', 'ASDFGHJK', 'PYXCVBNML'];
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

// Wiring diagram geometry: reflector on the left, keys and lamps on the right, as in the machine.
const STAGES = ['Reflector', 'Left', 'Middle', 'Right', 'Plugboard', 'Keys / lamps'];
const COLUMN_GAP = 96;
const LEFT = 40;
const ROW = 13;
const TOP = 34;
const DIAGRAM_WIDTH = LEFT * 2 + COLUMN_GAP * (STAGES.length - 1);
const DIAGRAM_HEIGHT = TOP + ROW * 26 + 10;

const x = (stage: number) => LEFT + stage * COLUMN_GAP;
const y = (letter: string) => TOP + LETTERS.indexOf(letter) * ROW + ROW / 2;

const shift = (letter: string, by: number) => LETTERS[(LETTERS.indexOf(letter) + by + 26) % 26];

function Drum({ letter, label, stepped }: { letter: string; label: string; stepped: boolean }) {
    return (
        <div className={stepped ? 'enigma-drum stepped' : 'enigma-drum'}>
            <span className="enigma-drum-label">{label}</span>
            <div className="enigma-drum-face">
                {/* Keyed by letter so a step re-runs the roll animation. */}
                <div className="enigma-drum-strip" key={letter}>
                    <span>{shift(letter, -1)}</span>
                    <span className="enigma-drum-window">{letter}</span>
                    <span>{shift(letter, 1)}</span>
                </div>
            </div>
        </div>
    );
}

/**
 * A picture of the machine for the last key press: rotor windows (with the
 * double step called out), the current's path through the wiring, and the
 * keyboard and lampboard.
 */
function EnigmaMachine({ path, windowsBefore, onKey }: Props) {
    const windows = path?.windows ?? windowsBefore;
    const stepped = [...windows].map((letter, i) => path !== undefined && letter !== windowsBefore[i]);
    // The left rotor only moves when the middle one double-steps.
    const doubleStep = path !== undefined && stepped[0];

    // Points for the forward and return paths: [stage, letter].
    let forward: [number, string][] = [];
    let back: [number, string][] = [];
    if (path) {
        const s = path.steps.map(step => step.letter);
        forward = [[5, path.input], [4, s[0]], [3, s[1]], [2, s[2]], [1, s[3]], [0, s[4]]];
        back = [[0, s[4]], [1, s[5]], [2, s[6]], [3, s[7]], [4, s[8]], [5, path.output]];
    }
    const points = (list: [number, string][]) => list.map(([stage, letter]) => `${x(stage)},${y(letter)}`).join(' ');

    const description = path
        ? `${path.input} goes in, through the plugboard (${path.steps[0].letter}), rotors right, middle and left (${path.steps.slice(1, 4).map(step => step.letter).join(', ')}), is reflected to ${path.steps[4].letter}, comes back through the rotors (${path.steps.slice(5, 8).map(step => step.letter).join(', ')}) and plugboard, and lights ${path.output}.`
        : 'Press a key to see its path through the machine.';

    return (
        <div className="enigma-machine">
            <div className="enigma-drums" aria-label={`Rotor windows ${windows}`}>
                <Drum letter={windows[0]} label="Left" stepped={stepped[0]} />
                <Drum letter={windows[1]} label="Middle" stepped={stepped[1]} />
                <Drum letter={windows[2]} label="Right" stepped={stepped[2]} />
            </div>
            <p className="enigma-step-note" aria-live="polite">
                {doubleStep
                    ? <><strong>Double step!</strong> The middle rotor was at its notch, so it turned again and pushed the left rotor on.</>
                    : path ? 'The right rotor turns before every key press.' : 'Type or press a key.'}
            </p>

            <div className="enigma-diagram-wrap" tabIndex={0} role="region" aria-label="Signal wiring diagram (scrolls sideways)">
                <svg
                    className="enigma-diagram"
                    viewBox={`0 0 ${DIAGRAM_WIDTH} ${DIAGRAM_HEIGHT}`}
                    role="img"
                    aria-label={description}
                >
                    {STAGES.map((stage, i) => (
                        <g key={stage}>
                            <text className="enigma-stage-label" x={x(i)} y={14}>{stage}</text>
                            <line className="enigma-stage-line" x1={x(i)} y1={TOP} x2={x(i)} y2={TOP + ROW * 26} />
                            {[...LETTERS].map(letter => (
                                <text
                                    key={letter}
                                    className={
                                        forward.some(([s, l]) => s === i && l === letter) || back.some(([s, l]) => s === i && l === letter)
                                            ? 'enigma-stage-letter on'
                                            : 'enigma-stage-letter'
                                    }
                                    x={x(i) + (i === 0 ? -10 : 10)}
                                    y={y(letter)}
                                >
                                    {letter}
                                </text>
                            ))}
                        </g>
                    ))}
                    {path && (
                        <>
                            <polyline className="enigma-wire forward" points={points(forward)} />
                            <polyline className="enigma-wire back" points={points(back)} />
                        </>
                    )}
                </svg>
            </div>

            <div className="enigma-boards">
                <div className="enigma-lampboard" aria-label="Lampboard">
                    <span className="enigma-board-label" aria-hidden="true">Lampboard</span>
                    {ROWS.map(row => (
                        <div className="enigma-board-row" key={row}>
                            {[...row].map(letter => (
                                <span key={letter} className={path?.output === letter ? 'enigma-lamp lit' : 'enigma-lamp'}>{letter}</span>
                            ))}
                        </div>
                    ))}
                </div>
                <div className="enigma-keyboard">
                    <span className="enigma-board-label" aria-hidden="true">Keyboard (click to type)</span>
                    {ROWS.map(row => (
                        <div className="enigma-board-row" key={row}>
                            {[...row].map(letter => (
                                <button
                                    type="button"
                                    key={letter}
                                    className={path?.input === letter ? 'enigma-key pressed' : 'enigma-key'}
                                    onClick={() => onKey(letter)}
                                    aria-label={`Key ${letter}`}
                                >
                                    {letter}
                                </button>
                            ))}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default EnigmaMachine;
