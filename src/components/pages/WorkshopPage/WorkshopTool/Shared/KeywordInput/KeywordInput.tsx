import { useId } from 'react';
import './KeywordInput.css';

interface KeywordInputProps {
    label: string;
    placeholder: string;
    value: string;
    onChange: (value: string) => void;
}

function KeywordInput({
    label,
    placeholder,
    value,
    onChange
}: KeywordInputProps) {
    const id = useId();

    return (
        <div className="keyword-input-container">
            <label className="keyword-input-label" htmlFor={id}>
                {label}
            </label>

            <input
                id={id}
                className="keyword-input"
                type="text"
                placeholder={placeholder}
                value={value}
                onChange={(e) => onChange(e.target.value)}
            />
        </div>
    );
}

export default KeywordInput;