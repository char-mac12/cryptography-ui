import ResultsCount from "./ResultsCount/ResultsCount"
import SearchBar from "./SearchBar/SearchBar"
import './SearchPanel.css'

type SearchPanelProps = {
    searchTerm: string;
    onSearchChange: (value: string) => void
    results: number;
}

function SearchPanel({
    searchTerm,
    onSearchChange,
    results
}: SearchPanelProps) {
    return (
        <div className="search-panel">
            {/* Sidebar toggle hidden until the category sidebar exists */}
            <SearchBar 
                value={searchTerm}
                onChange={onSearchChange}
            />
            <ResultsCount results={results} />
        </div>
    )
}

export default SearchPanel