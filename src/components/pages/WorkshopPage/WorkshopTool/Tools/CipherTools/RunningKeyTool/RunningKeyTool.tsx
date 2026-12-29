import '../../Shared/toolLayout.css';
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import CipherModeSelector from '../../../CipherShared/CipherModeSelector/CipherModeSelector';
import CipherTextArea from '../../../CipherShared/CipherTextArea/CipherTextArea';
import NoticeBox from '../../../Shared/NoticeBox/NoticeBox';
import { useCipherText } from '../../../CipherShared/useCipherText';
import { useHandoff } from '../../../../../Shared/handoff';
import { usePersistentState } from '../../../../../Shared/usePersistentState';
import { normaliseText } from '../../../../../../../cryptography/utils/textNormaliser';
import ParameterSelect from '../../../Shared/ParameterSelect/ParameterSelect';
import CipherParameter from '../../../CipherShared/CipherParameter/CipherParameter';
import KeyStreamStrip from '../../Shared/KeyStreamStrip/KeyStreamStrip';
import { RUNNING_KEY_PASSAGES, decryptRunningKey, encryptRunningKey, runningKeyStream } from '../../../../../../../cryptography/ciphers/runningKey';
import KeywordInput from '../../../Shared/KeywordInput/KeywordInput';

const CUSTOM = 'custom';

function RunningKeyTool() {
    const [passageId, setPassageId] = usePersistentState("running-key.passage", RUNNING_KEY_PASSAGES[0].id);
    const [customText, setCustomText] = usePersistentState("running-key.custom", "");
    const [offset, setOffset] = usePersistentState("running-key.offset", 0);
    const keyText = passageId === CUSTOM ? customText : RUNNING_KEY_PASSAGES.find(p => p.id === passageId)?.text ?? RUNNING_KEY_PASSAGES[0].text;
    const stream = runningKeyStream(keyText, offset);

    const { mode, setMode, swap, load, setInput, plaintext, ciphertext } = useCipherText(
        text => encryptRunningKey(text, keyText, offset),
        text => decryptRunningKey(text, keyText, offset),
        "running-key",
    );
    useHandoff("running-key", handoff => load(handoff.text, "decrypt"));

    const plainLetters = normaliseText(plaintext);
    const cipherLetters = normaliseText(ciphertext);
    const tooShort = plainLetters.length > stream.length;
    const columns = [...plainLetters].slice(0, 60).map((letter, i) => ({ input: letter, key: stream[i] ?? '', output: cipherLetters[i] ?? '' }));

    return (
        <div className="tool-layout">
            <InfoPanel text="A running key cipher is a Vigenère cipher whose key is a long passage of text, usually a page of a book both sides own, so the key never repeats. Kasiski examination and the Friedman test, which look for a repeating key, find nothing. It's still breakable, because the key is English too: common pairs like E with T or the with and turn up far more often than chance, and a codebreaker who guesses a word in either the message or the key can work out the matching piece of the other." />

            <CipherModeSelector mode={mode} setMode={setMode} />

            <div className="tool-settings">
                <ParameterSelect
                    name="Key passage"
                    value={passageId}
                    options={[...RUNNING_KEY_PASSAGES.map(p => ({ value: p.id, label: p.title })), { value: CUSTOM, label: 'Your own text' }]}
                    onChange={setPassageId}
                />
                <CipherParameter name="Start at letter" value={offset + 1} min={1} max={Math.max(1, normaliseText(keyText).length)} onChange={value => setOffset(Math.max(0, (Number(value) || 1) - 1))} />
            </div>

            {passageId === CUSTOM && (
                <KeywordInput label="Key text" placeholder="Paste a passage both sides have, e.g. a page of a book..." value={customText} onChange={setCustomText} />
            )}

            <CipherTextArea mode={mode} plaintext={plaintext} setPlaintext={setInput} ciphertext={ciphertext} setCiphertext={setInput} onSwap={swap} />

            {tooShort && <NoticeBox text={`The key runs out after ${stream.length} letters, so the rest of the message is left as it is. Choose a longer passage or an earlier starting letter.`} />}

            {columns.length > 0 && (
                <section className="tool-section">
                    <ToolHeader title="Key Stream" />
                    <p className="tool-muted">Each message letter is shifted by the passage letter under it. The key never repeats, so no pattern lines up.</p>
                    <KeyStreamStrip columns={columns} labels={['Plain', 'Key', 'Cipher']} />
                </section>
            )}
        </div>
    );
}

export default RunningKeyTool;
