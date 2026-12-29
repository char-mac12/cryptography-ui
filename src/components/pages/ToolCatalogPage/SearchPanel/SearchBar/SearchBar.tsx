import './SearchBar.css'

type SearchBarProps = {
    value: string;
    onChange: (value: string) => void;
}

function SearchBar({ value, onChange }: SearchBarProps) {
    return <div className="search-bar">
        <span className="search-icon" aria-hidden="true">⌕</span>

        <input
            type="search"
            aria-label="Search tools"
            placeholder="Search ciphers..."
            value={value}
            onChange={(e) => onChange(e.target.value)}
        />

        {value && (
            <button 
                type="button"
                className="cancel-search"
                aria-label="Clear search"
                onClick={() => onChange("")}
            >
                X
            </button>
        )}
    </div>
}

export default SearchBar