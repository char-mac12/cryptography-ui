import { useId } from "react";
import "./CatalogFilters.css";
import { CATEGORIES, DIFFICULTIES, STATUSES, hasActiveFilters, type CatalogFilterState } from "../catalogFilters";

type Props = {
    filters: CatalogFilterState;
    onChange: (filters: CatalogFilterState) => void;
    onClear: () => void;
};

function toggle(values: string[], value: string) {
    return values.includes(value) ? values.filter(v => v !== value) : [...values, value];
}

function Chip({ label, pressed, onClick }: { label: string; pressed: boolean; onClick: () => void }) {
    return (
        <button type="button" className="catalog-chip" aria-pressed={pressed} onClick={onClick}>
            {label}
        </button>
    );
}

function CatalogFilters({ filters, onChange, onClear }: Props) {
    const categoryId = useId();

    return (
        <div className="catalog-filters" role="group" aria-label="Filters">
            <div className="catalog-filter-group" aria-label="Difficulty">
                {DIFFICULTIES.map(difficulty => (
                    <Chip
                        key={difficulty}
                        label={difficulty}
                        pressed={filters.difficulty.includes(difficulty)}
                        onClick={() => onChange({ ...filters, difficulty: toggle(filters.difficulty, difficulty) })}
                    />
                ))}
            </div>

            <div className="catalog-filter-group" aria-label="Status">
                {STATUSES.map(status => (
                    <Chip
                        key={status}
                        label={status}
                        pressed={filters.status.includes(status)}
                        onClick={() => onChange({ ...filters, status: toggle(filters.status, status) })}
                    />
                ))}
            </div>

            <div className="catalog-filter-group">
                <Chip
                    label="◉ Interactive visualisation"
                    pressed={filters.visualisation}
                    onClick={() => onChange({ ...filters, visualisation: !filters.visualisation })}
                />
            </div>

            <div className="catalog-filter-group catalog-category">
                <label htmlFor={categoryId}>Category</label>
                <select
                    id={categoryId}
                    value={filters.category}
                    onChange={event => onChange({ ...filters, category: event.target.value })}
                >
                    <option value="">All categories</option>
                    {CATEGORIES.map(category => <option key={category} value={category}>{category}</option>)}
                </select>
            </div>

            {hasActiveFilters(filters) && (
                <button type="button" className="catalog-clear" onClick={onClear}>Clear filters</button>
            )}
        </div>
    );
}

export default CatalogFilters;
