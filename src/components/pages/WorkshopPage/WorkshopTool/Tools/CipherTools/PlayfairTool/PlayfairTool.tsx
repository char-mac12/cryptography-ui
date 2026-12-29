import './PlayfairTool.css'
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import CipherTextArea from '../../../CipherShared/CipherTextArea/CipherTextArea';
import FrequencySection from '../../../CipherShared/FrequencySection/FrequencySection';
import { decryptPlayfair, encryptPlayfair, generateKeywordSquare, playfairDecryptionSteps, playfairEncryptionSteps } from '../../../../../../../cryptography/ciphers/playfair';
import KeywordInput from '../../../Shared/KeywordInput/KeywordInput';
import KeywordPreparation from './KeywordPreparation/KeywordPreparation';
import CollapsiblePanel from '../../../Shared/CollapsiblePanel/CollapsiblePanel';
import PlaintextPreparation from './PlaintextPreparation/PlaintextPreparation';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import DigraphFrequencyTable from '../../../CipherShared/DigraphFrequencyTable/DigraphFrequencyTable';
import PlayfairWalkthrough from './PlayfairWalkthrough/PlayfairWalkthrough';
import CiphertextPreparation from './CiphertextPreparation/CiphertextPreparation';
import { useHandoff } from '../../../../../Shared/handoff';
import { useCipherText } from '../../../CipherShared/useCipherText';
import PlayfairSolverPanel from './PlayfairSolverPanel';
import NoticeBox from '../../../Shared/NoticeBox/NoticeBox';
import { usePersistentState } from '../../../../../Shared/usePersistentState';
import CipherModeSelector from '../../../CipherShared/CipherModeSelector/CipherModeSelector';

function PlayfairTool() {
    const [keyword, setKeyword] = usePersistentState("playfair.keyword", "");

    const { mode, setMode, swap, load, setInput, plaintext, ciphertext } = useCipherText(
        text => encryptPlayfair(text, keyword),
        text => decryptPlayfair(text, keyword),
        "playfair",
    );
    useHandoff("playfair", handoff => {
        if (typeof handoff.params?.keyword === "string") setKeyword(handoff.params.keyword);
        load(handoff.text, "decrypt");
    });

    const square = generateKeywordSquare(keyword);

    const steps = mode === 'encrypt'
        ? playfairEncryptionSteps(plaintext, keyword)
        : playfairDecryptionSteps(ciphertext, keyword)

    const handleKeywordChange = (value: string) => {
        setKeyword(value);
    }

    const infoPanelText = "Encrypts pairs of letters using a 5×5 grid generated from a keyword. Designed to hide individual letter frequencies."
    const frequencyNoticeText = "Notice: Single-letter frequency analysis is less effective against the Playfair cipher as it encrypts pairs of letters rather than individual letters. This disguises the normal frequency patterns that are commonly used to analyse simple substitution ciphers.";
    const digraphNoticeText = "Notice: Digraph frequency analysis is more effective against the Playfair cipher as it examines the pairs of letters that are actually encrypted. Repeated digraph patterns can reveal statistical information about the ciphertext."

    return (
        <div className="caesar-tool">
            <InfoPanel text={infoPanelText} />

            <CipherModeSelector mode={mode} setMode={setMode} />

            <KeywordInput 
                label="Keyword"
                placeholder="Enter keyword..."
                value={keyword}
                onChange={handleKeywordChange}
            />

            <CipherTextArea
                mode={mode}
                plaintext={plaintext}
                setPlaintext={setInput}
                ciphertext={ciphertext}
                setCiphertext={setInput}
                onSwap={swap}
            />

            {mode === 'decrypt' && ciphertext.replace(/[^a-z]/gi, '').length % 2 === 1 && <NoticeBox text="Playfair ciphertext always has an even number of letters, so a letter may be missing or extra. The last letter has been padded with X to decrypt it." />}

            {mode === 'decrypt' && <PlayfairSolverPanel key={ciphertext} ciphertext={ciphertext} onUse={setKeyword} />}

            <ToolHeader title={mode === 'encrypt' ? "Encryption Walkthrough" : "Decryption Walkthrough"} />

            <CollapsiblePanel title="Keyword Square Preparation">
                {keyword.length > 0 
                    ? <KeywordPreparation keyword={keyword} />
                    : <p>Enter a keyword to see how to transform it into a keyword square...</p>
                }
            </CollapsiblePanel>

            <CollapsiblePanel
                title={
                    mode === "encrypt"
                        ? "Plaintext Preparation"
                        : "Ciphertext Preparation"
                }
            >
                {mode === "encrypt" ? (
                    plaintext.length > 0 ? (
                        <PlaintextPreparation plaintext={plaintext} />
                    ) : (
                        <p>
                            Enter some plaintext to see how it is cleaned, split into
                            digraphs, and prepared for Playfair encryption...
                        </p>
                    )
                ) : (
                    ciphertext.length > 0 ? (
                        <CiphertextPreparation ciphertext={ciphertext} />
                    ) : (
                        <p>
                            Enter some ciphertext to see how it is cleaned and split into
                            digraphs ready for Playfair decryption...
                        </p>
                    )
                )}
            </CollapsiblePanel>

            <CollapsiblePanel title={mode === 'encrypt' ? "Encryption Walkthrough" : "Decryption Walkthrough"}>
                {keyword.length > 0 && (mode === 'encrypt' ? plaintext : ciphertext).length > 0
                    ? <PlayfairWalkthrough key={`${mode}-${plaintext}-${ciphertext}-${keyword}`} mode={mode} square={square} steps={steps} />
                    : <p>{mode === 'encrypt' 
                            ? "Enter a keyword and plaintext to see how each letter pair is encrypted using the keyword square and Playfair rules..." 
                            : "Enter a keyword and ciphertext to see how each letter pair is decrypted using the keyword square and Playfair rules..."
                    }</p>
                }
            </CollapsiblePanel>

            <FrequencySection 
                mode={mode}
                plaintext={plaintext}
                ciphertext={ciphertext}
                noticeText={frequencyNoticeText}
            />

            <ToolHeader title="Digraph Frequency Analysis" />
            {ciphertext.length > 0 ? (
                <DigraphFrequencyTable
                    text={ciphertext}
                    noticeText={digraphNoticeText}
                />
            ) : (
                <p>Frequency analysis will appear here when text is entered.</p>
            )}
        </div>
    )
}

export default PlayfairTool