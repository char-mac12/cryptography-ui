import { usePersistentState } from "../../../Shared/usePersistentState";

export type CipherMode = "encrypt" | "decrypt";

/**
 * The text state for an encrypt/decrypt tool. Only the text you type is
 * stored; the other box is always computed from it with the current key,
 * so the two can never get out of step.
 *
 * Pass encrypt/decrypt functions that close over the current key. The text
 * and mode are saved in the browser, so they survive a refresh.
 */
export function useCipherText(
    encrypt: (text: string) => string,
    decrypt: (text: string) => string,
    /** Saves the text and mode under this key (e.g. the tool id) across refreshes. */
    storageKey: string,
) {
    const [mode, setModeState] = usePersistentState<CipherMode>(`${storageKey}.mode`, "encrypt");
    const [input, setInput] = usePersistentState(`${storageKey}.input`, "");

    const output = mode === "encrypt" ? encrypt(input) : decrypt(input);
    const plaintext = mode === "encrypt" ? input : output;
    const ciphertext = mode === "encrypt" ? output : input;

    /** Switches mode, carrying the current output over as the new input. */
    const setMode = (newMode: CipherMode) => {
        if (newMode === mode) return;
        setInput(output);
        setModeState(newMode);
    };

    const swap = () => setMode(mode === "encrypt" ? "decrypt" : "encrypt");

    /** Replaces the text outright, e.g. text passed from the detector. */
    const load = (text: string, newMode: CipherMode) => {
        setModeState(newMode);
        setInput(text);
    };

    return { mode, setMode, swap, load, input, setInput, output, plaintext, ciphertext };
}
