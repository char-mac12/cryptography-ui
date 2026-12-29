import { useState } from "react";
import ToolCatalogGrid from "./ToolCatalogGrid/ToolCatalogGrid"
import ToolCatalogLegend from "./ToolCatalogLegend/ToolCatalogLegend"
import "./ToolCatalogPage.css"
import SearchPanel from "./SearchPanel/SearchPanel"
import { catalog } from "../../../data/catalog";

function ToolCatalogPage() {
    const [searchTerm, setSearchTerm] = useState("");

    const filteredTools = catalog.filter(catalogItem => 
        catalogItem.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <section className="tool-catalog">
            {/* <aside className="sidebar">
                <ToolCatalogSidebar />
            </aside> */}
            <div className="tool-catalog-main">
                <SearchPanel 
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    results={filteredTools.length}
                />
                
                <ToolCatalogGrid tools={filteredTools}/>
                
                <ToolCatalogLegend />
            </div>
        </section>
    )
}

export default ToolCatalogPage