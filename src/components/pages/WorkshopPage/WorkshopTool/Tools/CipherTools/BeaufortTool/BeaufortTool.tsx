import '../../Shared/toolLayout.css';
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import ToolTextArea from '../../../../../Shared/ToolTextArea/ToolTextArea';
import KeywordInput from '../../../Shared/KeywordInput/KeywordInput';
import NoticeBox from '../../../Shared/NoticeBox/NoticeBox';
import KeyStreamStrip from '../../Shared/KeyStreamStrip/KeyStreamStrip';
import CollapsiblePanel from '../../../Shared/CollapsiblePanel/CollapsiblePanel';
import PolyalphabeticCrack from '../../Shared/PolyalphabeticCrack/PolyalphabeticCrack';
import { useHandoff } from '../../../../../Shared/handoff';
import { usePersistentState } from '../../../../../Shared/usePersistentState';
import { beaufort } from '../../../../../../../cryptography/ciphers/beaufort';
import { normaliseText } from '../../../../../../../cryptography/utils/textNormaliser';

function BeaufortTool() {
    const [key, setKey] = usePersistentState("beaufort.key", "FORTIFICATION");
    const [input, setInput] = usePersistentState("beaufort.input", "");
    useHandoff("beaufort", handoff => {
        setInput(handoff.text);
        if (typeof handoff.params?.keyword === "string") setKey(handoff.params.keyword);
    });

    const cleanKey = normaliseText(key);
    const output = cleanKey ? beaufort(input, key) : input;
    const inLetters = normaliseText(input);
    const outLetters = normaliseText(output);
    const columns = cleanKey
        ? [...inLetters].slice(0, 60).map((letter, i) => ({ input: letter, key: cleanKey[i % cleanKey.length], output: outLetters[i] }))
        : [];

    return (
        <div className="tool-layout">
            <InfoPanel text="The Beaufort cipher looks like Vigenère, but each letter becomes key − letter instead of letter + key. That small change makes it reciprocal: the same step encrypts and decrypts, so there is no mode to choose. The US Army's M-209 cipher machine used it in the Second World War. Like Vigenère, its repeating key can be found with the Kasiski examination." />

            <KeywordInput label="Key" placeholder="Enter a key..." value={key} onChange={setKey} />
            {!cleanKey && <NoticeBox text="Enter a key to encrypt." />}

            <ToolTextArea
                inputTitle="Input"
                outputTitle="Output"
                inputText={input}
                outputText={output}
                inputPlaceholder="Type a message or ciphertext: the same step does both..."
                onInputChange={setInput}
                onSwap={() => setInput(output)}
            />

            {columns.length > 0 && (
                <section className="tool-section">
                    <ToolHeader title="Key Stream" />
                    <p className="tool-muted">Each output letter is the key letter minus the input letter (A = 0). Run the output through again and you get the input back.</p>
                    <KeyStreamStrip columns={columns} labels={['In', 'Key', 'Out']} />
                </section>
            )}

            <CollapsiblePanel title="Crack a Beaufort Ciphertext">
                <p className="tool-muted">Paste a ciphertext in the box above: this treats it as Beaufort and recovers the key, the same way Vigenère is broken.</p>
                <PolyalphabeticCrack ciphertext={input} kind="beaufort" onUse={setKey} />
            </CollapsiblePanel>
        </div>
    );
}

export default BeaufortTool;
