import './OpenToolButton.css'

type OpenToolButtonProps = {
    onClick?: () => void;
    disabled?: boolean;
}

function OpenToolButton({ onClick, disabled = false }: OpenToolButtonProps) {
    return (
        <button
            className="open-tool-button"
            onClick={onClick}
            disabled={disabled}
        >
            {disabled ? "Coming Soon" : "Open Tool →"}
        </button>
    )
}

export default OpenToolButton
