import { useHandoff } from '../../../Shared/handoff';
import { usePersistentState } from '../../../Shared/usePersistentState';

/**
 * State for a simple encode/decode tool: the mode and typed text are saved,
 * detector links open it in decode mode, and swapping moves the output into
 * the input. `decode` may return null for input that isn't valid.
 */
export function useEncoding(id: string, encode: (text: string) => string, decode: (text: string) => string | null) {
    const [mode, setMode] = usePersistentState<'encode' | 'decode'>(`${id}.mode`, 'encode');
    const [input, setInput] = usePersistentState(`${id}.input`, "");
    useHandoff(id, handoff => {
        setMode("decode");
        setInput(handoff.text);
    });

    const decoded = mode === 'decode' ? decode(input) : null;
    const invalid = mode === 'decode' && input.trim() !== '' && decoded === null;
    const output = mode === 'encode' ? encode(input) : decoded ?? '';
    /** The plain text, whichever box it's in. */
    const plain = mode === 'encode' ? input : output;

    const swap = () => {
        setInput(output);
        setMode(current => current === 'encode' ? 'decode' : 'encode');
    };
    const changeMode = (newMode: 'encode' | 'decode') => { if (newMode !== mode) swap(); };

    return { mode, input, setInput, output, plain, invalid, swap, changeMode };
}
