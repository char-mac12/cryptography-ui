import { useSearchParams } from "react-router-dom";
import ToolCatalogGrid from "./ToolCatalogGrid/ToolCatalogGrid"
import ToolCatalogLegend from "./ToolCatalogLegend/ToolCatalogLegend"
import "./ToolCatalogPage.css"
import SearchPanel from "./SearchPanel/SearchPanel"
import CatalogFilters from "./CatalogFilters/CatalogFilters";
import { catalog } from "../../../data/catalog";
import { filterCatalog, readFilters, writeFilters, type CatalogFilterState } from "./catalogFilters";

function ToolCatalogPage() {
    // Search and filters live in the address, so a filtered view can be shared.
    const [params, setParams] = useSearchParams();
    const filters = readFilters(params);
    const setFilters = (next: CatalogFilterState) => setParams(writeFilters(next), { replace: true });
    const clear = () => setParams(new URLSearchParams(), { replace: true });

    const filteredTools = filterCatalog(catalog, filters);

    return (
        <section className="tool-catalog">
            <div className="tool-catalog-main">
                <SearchPanel 
                    searchTerm={filters.q}
                    onSearchChange={q => setFilters({ ...filters, q })}
                    results={filteredTools.length}
                />

                <CatalogFilters filters={filters} onChange={setFilters} onClear={clear} />
                
                {filteredTools.length > 0
                    ? <ToolCatalogGrid tools={filteredTools}/>
                    : (
                        <div className="catalog-empty">
                            <p>No tools match these filters.</p>
                            <button type="button" className="catalog-clear" onClick={clear}>Clear filters</button>
                        </div>
                    )}
                
                <ToolCatalogLegend />
            </div>
        </section>
    )
}

export default ToolCatalogPage
