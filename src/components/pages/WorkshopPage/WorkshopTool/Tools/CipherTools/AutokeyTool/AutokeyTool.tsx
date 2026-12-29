import '../../Shared/toolLayout.css';
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import CipherModeSelector from '../../../CipherShared/CipherModeSelector/CipherModeSelector';
import CipherTextArea from '../../../CipherShared/CipherTextArea/CipherTextArea';
import KeywordInput from '../../../Shared/KeywordInput/KeywordInput';
import NoticeBox from '../../../Shared/NoticeBox/NoticeBox';
import KeyStreamStrip from '../../Shared/KeyStreamStrip/KeyStreamStrip';
import { useCipherText } from '../../../CipherShared/useCipherText';
import { useHandoff } from '../../../../../Shared/handoff';
import { usePersistentState } from '../../../../../Shared/usePersistentState';
import { autokeyKeystream, decryptAutokey, encryptAutokey } from '../../../../../../../cryptography/ciphers/autokey';
import { normaliseText } from '../../../../../../../cryptography/utils/textNormaliser';

function AutokeyTool() {
    const [key, setKey] = usePersistentState("autokey.key", "QUEENLY");
    const hasKey = normaliseText(key).length > 0;
    const { mode, setMode, swap, load, setInput, plaintext, ciphertext } = useCipherText(
        text => hasKey ? encryptAutokey(text, key) : text,
        text => hasKey ? decryptAutokey(text, key) : text,
        "autokey",
    );
    useHandoff("autokey", handoff => {
        load(handoff.text, "decrypt");
        if (typeof handoff.params?.keyword === "string") setKey(handoff.params.keyword);
    });

    const plainLetters = normaliseText(plaintext);
    const cipherLetters = normaliseText(ciphertext);
    const primerLength = normaliseText(key).length;
    const stream = hasKey ? autokeyKeystream(plainLetters, key) : '';
    const columns = [...plainLetters].slice(0, 60).map((letter, i) => ({
        input: letter, key: stream[i], output: cipherLetters[i] ?? '', accent: i < primerLength,
    }));

    return (
        <div className="tool-layout">
            <InfoPanel text="The autokey cipher, which Vigenère himself described, starts with a short primer key and then uses the message itself as the rest of the key. Because the key never repeats, the Kasiski examination and Friedman test, which look for a repeating key, find nothing. It can still be broken, by guessing common words and seeing what key they imply." />

            <CipherModeSelector mode={mode} setMode={setMode} />
            <KeywordInput label="Primer key" placeholder="Enter a key..." value={key} onChange={setKey} />
            {!hasKey && <NoticeBox text="Enter a primer key to encrypt." />}

            <CipherTextArea mode={mode} plaintext={plaintext} setPlaintext={setInput} ciphertext={ciphertext} setCiphertext={setInput} onSwap={swap} />

            {hasKey && columns.length > 0 && (
                <section className="tool-section">
                    <ToolHeader title="Key Stream" />
                    <p className="tool-muted">The highlighted key letters are the primer; after that, the key is the plaintext itself, shifted along.</p>
                    <KeyStreamStrip columns={columns} labels={['Plain', 'Key', 'Cipher']} />
                </section>
            )}
        </div>
    );
}

export default AutokeyTool;
