import { useState } from 'react';

type Props = {
    id: string;
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
};

/**
 * A number box that can be cleared and retyped. The text is kept as typed
 * while editing and passed on whenever it is a number within min and max;
 * leaving the box clamps anything out of range and shows the value in use. Replacing the text
 * with a fallback on every keystroke made "clear, then type 17" come out as
 * 317 or 21.
 */
function NumberInput({ id, value, onChange, min, max }: Props) {
    const [draft, setDraft] = useState(String(value));
    const [shown, setShown] = useState(value);

    // Follow changes made from outside.
    if (value !== shown) {
        setShown(value);
        if (Number(draft) !== value) setDraft(String(value));
    }

    const clamp = (n: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));

    return (
        <input
            id={id}
            type="number"
            className="modern-input"
            min={min}
            max={max}
            value={draft}
            onChange={event => {
                const text = event.target.value;
                setDraft(text);
                const n = Math.trunc(Number(text));
                // Only in-range numbers count while typing: clamping "1" to a
                // minimum of 3 mid-edit would turn "17" into "37".
                if (text.trim() !== '' && Number.isFinite(n) && n === clamp(n)) onChange(n);
            }}
            onBlur={() => {
                const n = Math.trunc(Number(draft));
                const final = draft.trim() !== '' && Number.isFinite(n) ? clamp(n) : value;
                if (final !== value) onChange(final);
                setDraft(String(final));
            }}
        />
    );
}

export default NumberInput;
