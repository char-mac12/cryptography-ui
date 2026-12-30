import '../../Shared/toolLayout.css';
import './EnigmaTool.css';
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import ToolTextArea from '../../../../../Shared/ToolTextArea/ToolTextArea';
import ParameterSelect from '../../../Shared/ParameterSelect/ParameterSelect';
import KeywordInput from '../../../Shared/KeywordInput/KeywordInput';
import NoticeBox from '../../../Shared/NoticeBox/NoticeBox';
import EnigmaMachine from './EnigmaMachine/EnigmaMachine';
import { useHandoff } from '../../../../../Shared/handoff';
import { usePersistentState } from '../../../../../Shared/usePersistentState';
import {
    DEFAULT_ENIGMA_SETTINGS,
    REFLECTORS,
    ROTORS,
    runEnigma,
    type EnigmaSettings,
} from '../../../../../../../cryptography/ciphers/enigma';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const LETTER_OPTIONS = LETTERS.map((letter, index) => ({ value: String(index), label: letter }));
const RING_OPTIONS = LETTERS.map((letter, index) => ({ value: String(index), label: `${letter} (${String(index + 1).padStart(2, '0')})` }));
const ROTOR_OPTIONS = Object.keys(ROTORS).map(name => ({ value: name, label: `Rotor ${name}` }));
const REFLECTOR_OPTIONS = Object.keys(REFLECTORS).map(name => ({ value: name, label: `Reflector ${name}` }));
const SLOTS = ['Left', 'Middle', 'Right'] as const;

type Triple<T> = [T, T, T];

function replaceAt<T>(values: Triple<T>, index: number, value: T): Triple<T> {
    const next = [...values] as Triple<T>;
    next[index] = value;
    return next;
}

const letterIndexes = (text: string): Triple<number> | null => {
    const letters = text.toUpperCase().replace(/[^A-Z]/g, '');
    return letters.length === 3 ? [...letters].map(letter => letter.charCodeAt(0) - 65) as Triple<number> : null;
};

/**
 * Settings handed over with a message (e.g. from a historical message):
 * rotors "II IV V", reflector "B", rings "BUL", positions "BLA" and plugboard
 * pairs. Anything missing or unknown keeps the default.
 */
function settingsFromParams(params?: Record<string, string | number>): EnigmaSettings | null {
    if (!params) return null;
    const rotors = String(params.rotors ?? '').split(/\s+/).filter(name => name in ROTORS);
    return {
        rotors: rotors.length === 3 ? rotors as Triple<string> : DEFAULT_ENIGMA_SETTINGS.rotors,
        reflector: String(params.reflector ?? '') in REFLECTORS ? String(params.reflector) : DEFAULT_ENIGMA_SETTINGS.reflector,
        rings: letterIndexes(String(params.rings ?? '')) ?? DEFAULT_ENIGMA_SETTINGS.rings,
        positions: letterIndexes(String(params.positions ?? '')) ?? DEFAULT_ENIGMA_SETTINGS.positions,
        plugboard: typeof params.plugboard === 'string' ? params.plugboard : DEFAULT_ENIGMA_SETTINGS.plugboard,
    };
}

function EnigmaTool() {
    const [settings, setSettings] = usePersistentState<EnigmaSettings>("enigma.settings", DEFAULT_ENIGMA_SETTINGS);
    const [input, setInput] = usePersistentState("enigma.input", "");
    useHandoff("enigma", handoff => {
        setInput(handoff.text);
        const next = settingsFromParams(handoff.params);
        if (next) setSettings(next);
    });

    const run = runEnigma(input, settings, 200);
    const lastPath = run.paths[run.paths.length - 1];
    const windowsBefore = run.paths[run.paths.length - 2]?.windows ?? settings.positions.map(index => LETTERS[index]).join('');
    const startWindows = settings.positions.map(index => LETTERS[index]).join('');
    const duplicateRotors = new Set(settings.rotors).size < 3;

    const update = (changes: Partial<EnigmaSettings>) => setSettings(current => ({ ...current, ...changes }));

    // Enigma is symmetric: with the same start settings, the output decrypts
    // back to the input, so swapping just moves the text across.
    const handleSwap = () => setInput(run.output);

    return (
        <div className="tool-layout">
            <InfoPanel text="The Enigma machine scrambled each key press through a plugboard, three rotating wired rotors and a reflector, then back again. The right rotor turns with every key press and pushes the next rotor on at its notch, so the same letter is encrypted differently each time. Because the signal is reflected, Enigma is its own inverse: set the machine to the same start position and typing the ciphertext gives back the message. The reflector also means a letter is never encrypted as itself, a flaw the codebreakers at Bletchley Park exploited." />

            <section className="tool-section">
                <ToolHeader title="Machine Settings" />
                <div className="enigma-settings">
                    {SLOTS.map((slot, index) => (
                        <div className="enigma-rotor" key={slot}>
                            <span className="enigma-slot">{slot}</span>
                            <ParameterSelect
                                name={`${slot} rotor`}
                                value={settings.rotors[index]}
                                options={ROTOR_OPTIONS}
                                onChange={value => update({ rotors: replaceAt(settings.rotors, index, value) })}
                            />
                            <ParameterSelect
                                name={`${slot} ring`}
                                value={String(settings.rings[index])}
                                options={RING_OPTIONS}
                                onChange={value => update({ rings: replaceAt(settings.rings, index, Number(value)) })}
                            />
                            <ParameterSelect
                                name={`${slot} start`}
                                value={String(settings.positions[index])}
                                options={LETTER_OPTIONS}
                                onChange={value => update({ positions: replaceAt(settings.positions, index, Number(value)) })}
                            />
                        </div>
                    ))}
                </div>
                <div className="tool-settings">
                    <ParameterSelect
                        name="Reflector"
                        value={settings.reflector}
                        options={REFLECTOR_OPTIONS}
                        onChange={value => update({ reflector: value })}
                    />
                    <KeywordInput
                        label="Plugboard pairs"
                        placeholder="e.g. AB CD EF"
                        value={settings.plugboard}
                        onChange={value => update({ plugboard: value })}
                    />
                    <button type="button" className="tool-button" onClick={() => setSettings(DEFAULT_ENIGMA_SETTINGS)}>
                        Reset machine
                    </button>
                </div>
            </section>

            {duplicateRotors && <NoticeBox text="A real Enigma had only one of each rotor, so the same rotor can't be in two slots at once." />}
            {run.plugboardErrors.length > 0 && <NoticeBox text={`Plugboard: ${run.plugboardErrors.join('; ')}. Those pairs are ignored.`} />}

            <ToolTextArea
                inputTitle="Input"
                outputTitle="Output"
                inputText={input}
                outputText={run.output}
                inputPlaceholder="Type a message or ciphertext..."
                onInputChange={setInput}
                onSwap={handleSwap}
            />

            <div className="enigma-windows" aria-label="Rotor windows">
                <span className="tool-muted">Rotor windows</span>
                <span className="enigma-window-letters">{startWindows}</span>
                <span className="tool-muted">→</span>
                <span className="enigma-window-letters">{run.finalPositions}</span>
                <span className="tool-muted">after {run.paths.length === 200 ? '200+' : run.paths.length} key presses</span>
            </div>

            <section className="tool-section">
                <ToolHeader title="The Machine" />
                <EnigmaMachine path={lastPath} windowsBefore={windowsBefore} onKey={letter => setInput(current => current + letter)} />
            </section>

            <section className="tool-section">
                <ToolHeader title="Signal Path" />
                {!lastPath ? (
                    <p className="tool-muted">Type a letter to follow its path through the machine.</p>
                ) : (
                    <>
                        <p className="tool-muted">
                            Last key pressed: <span className="tool-chip">{lastPath.input}</span> with the rotors at{' '}
                            <span className="tool-chip">{lastPath.windows}</span>, lighting the lamp{' '}
                            <span className="tool-chip">{lastPath.output}</span>.
                        </p>
                        <ol className="enigma-path">
                            <li><span>Key</span><strong>{lastPath.input}</strong></li>
                            {lastPath.steps.map((step, index) => (
                                <li key={index} className={step.stage.startsWith('Reflector') ? 'reflector' : ''}>
                                    <span>{step.stage}</span>
                                    <strong>{step.letter}</strong>
                                </li>
                            ))}
                            <li><span>Lamp</span><strong>{lastPath.output}</strong></li>
                        </ol>
                    </>
                )}
            </section>
        </div>
    );
}

export default EnigmaTool;
