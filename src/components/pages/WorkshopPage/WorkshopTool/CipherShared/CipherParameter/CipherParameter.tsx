import { useId, useState } from 'react';
import './CipherParameter.css';

interface CipherParameterProps {
    name: string;
    value: number;
    onChange: (value: string) => void;
    min?: number;
    max?: number;
    options?: number[];
}

function CipherParameter({
    name,
    value,
    onChange,
    min,
    max,
    options
}: CipherParameterProps) {
    // Show the value in use, while letting the box be cleared mid-edit.
    const [inputValue, setInputValue] = useState(String(value));
    const [shownValue, setShownValue] = useState(value);
    const id = useId();

    // Follow changes made from outside, e.g. a key passed from the detector.
    if (value !== shownValue) {
        setShownValue(value);
        if (Number(inputValue) !== value) setInputValue(String(value));
    }

    const handleChange = (newValue: string) => {
        setInputValue(newValue);

        if (newValue !== "") {
            onChange(newValue);
        }
    };

    return (
        <div className="cipher-parameter">
            <label htmlFor={id}>
                {name}
            </label>

            {options ? (
                <select
                    id={id}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                >
                    {options.map((option) => (
                        <option key={option} value={option}>
                            {option}
                        </option>
                    ))}
                </select>
            ) : (
                <input
                    id={id}
                    type="number"
                    value={inputValue}
                    onChange={(event) => handleChange(event.target.value)}
                    min={min}
                    max={max}
                />
            )}
        </div>
    );
}

export default CipherParameter;