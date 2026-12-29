import { useEffect, useId, useState } from 'react'
import './TextBox.css'

type Props = {
    title: string;
    value: string;
    placeholder: string;
    onChange?: (value: string) => void;
    readOnly?: boolean;
};

function TextBox({
    title,
    value,
    placeholder,
    onChange,
    readOnly = false,
}: Props) {
    const id = useId();
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!copied) return;
        const timer = setTimeout(() => setCopied(false), 1500);
        return () => clearTimeout(timer);
    }, [copied]);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
        } catch {
            // Clipboard access can be blocked (e.g. insecure context); select the text instead.
            const textarea = document.getElementById(id) as HTMLTextAreaElement | null;
            textarea?.select();
        }
    };

    return (
        <div className="text-box">
            <div className="text-box-header">
                <label htmlFor={id}>{title}</label>
                <span className="text-box-actions">
                {onChange && !readOnly && (
                    <button
                        type="button"
                        className="text-box-copy"
                        onClick={() => onChange("")}
                        disabled={value === ''}
                        aria-label={`Clear ${title.toLowerCase()}`}
                    >
                        Clear
                    </button>
                )}
                <button
                    type="button"
                    className="text-box-copy"
                    onClick={copy}
                    disabled={value === ''}
                    aria-label={`Copy ${title.toLowerCase()}`}
                >
                    {copied ? 'Copied ✓' : 'Copy'}
                </button>
                </span>
                <span className="visually-hidden" role="status">{copied ? `${title} copied` : ''}</span>
            </div>
            <textarea
                id={id}
                value={value}
                onChange={(e) => onChange?.(e.target.value)}
                readOnly={readOnly}
                placeholder={placeholder}
            />
        </div>
    )
}

export default TextBox
