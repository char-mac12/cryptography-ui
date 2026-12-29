import './AffineTool.css'
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import CipherModeSelector from '../../../CipherShared/CipherModeSelector/CipherModeSelector';
import CipherTextArea from '../../../CipherShared/CipherTextArea/CipherTextArea';
import FrequencySection from '../../../CipherShared/FrequencySection/FrequencySection';
import { decryptAffine, encryptAffine } from '../../../../../../../cryptography/ciphers/affine';
import CipherParameter from '../../../CipherShared/CipherParameter/CipherParameter';
import NoticeBox from '../../../Shared/NoticeBox/NoticeBox';
import { useHandoff } from '../../../../../Shared/handoff';
import { useCipherText } from '../../../CipherShared/useCipherText';
import { usePersistentState } from '../../../../../Shared/usePersistentState';
import AffineConversionSection from './AffineConversionSection/AffineConversionSection';

function AffineTool() {
    const [a, setA] = usePersistentState("affine.a", 1);
    const [b, setB] = usePersistentState("affine.b", 0);

    const { mode, setMode, swap, load, input, setInput, plaintext, ciphertext } = useCipherText(
        text => encryptAffine(text, a, b),
        text => decryptAffine(text, a, b),
        "affine",
    );
    useHandoff("affine", handoff => {
        if (typeof handoff.params?.a === "number") setA(handoff.params.a);
        if (typeof handoff.params?.b === "number") setB(handoff.params.b);
        load(handoff.text, "decrypt");
    });

    const handleAChange = (value: string) => setA(Number(value));
    const handleBChange = (value: string) => setB(Number(value));

    const infoPanelText = "A substitution cipher which combines multiplication and addition using modular arithmetic to transform each letter in the alphabet."
    const aAndBNoticeText = "Choosing a and b: a must be coprime with the size of the alphabet (26) so that the cipher is reversible. This gives 12 possible values for a: 1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25. b can be any value from 0 - 25 and determines the additive shift applied after multipication.";
    const frequencyNoticeText = "Notice: An Affine Cipher is a one-to-one substitution, meaning each plaintext letter always maps to the same ciphertext letter. This makes frequency analysis useful because letter frequencies are preserved."
    const AFFINE_A_VALUES = [
        1, 3, 5, 7, 9, 11,
        15, 17, 19, 21, 23, 25
    ];

    return (
        <div className="caesar-tool">
            <InfoPanel text={infoPanelText} />

            <CipherModeSelector mode={mode} setMode={setMode} />

            <div className="affine-parameters">
                <CipherParameter
                    name="a"
                    value={a}
                    onChange={handleAChange}
                    options={AFFINE_A_VALUES}
                />
                <CipherParameter
                    name="b"
                    value={b}
                    onChange={handleBChange}
                    min={0}
                    max={25}
                />
            </div>
            <NoticeBox text={aAndBNoticeText} />

            <CipherTextArea
                mode={mode}
                plaintext={plaintext}
                setPlaintext={setInput}
                ciphertext={ciphertext}
                setCiphertext={setInput}
                onSwap={swap}
            />

            <AffineConversionSection text={input} a={a} b={b} mode={mode} />

            <FrequencySection 
                mode={mode}
                plaintext={plaintext}
                ciphertext={ciphertext}
                noticeText={frequencyNoticeText}
            />
        </div>
    )
}

export default AffineTool