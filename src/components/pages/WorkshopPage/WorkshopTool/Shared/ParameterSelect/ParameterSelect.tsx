import { useId } from 'react';
import './ParameterSelect.css';

interface ParameterSelectOption {
    value: string;
    label: string;
}

interface ParameterSelectProps {
    name: string;
    value: string;
    options: ParameterSelectOption[];
    onChange: (value: string) => void;
}

function ParameterSelect({
    name,
    value,
    options,
    onChange
}: ParameterSelectProps) {
    const id = useId();

    return (
        <div className="parameter-select">
            <label htmlFor={id}>
                {name}
            </label>

            <select
                id={id}
                value={value}
                onChange={(event) =>
                    onChange(event.target.value)
                }
            >
                {options.map((option) => (
                    <option
                        key={option.value}
                        value={option.value}
                    >
                        {option.label}
                    </option>
                ))}
            </select>
        </div>
    );
}

export default ParameterSelect;