import { catalog } from '../../../../data/catalog';
import { isToolAvailable } from '../WorkshopTool/availableTools';
import './ToolSelector.css'

type ToolSelectorProps = {
    selectedToolId: string;
    setSelectedToolId: (id: string) => void;
};

function ToolSelector(
    {
        selectedToolId, 
        setSelectedToolId
    } : ToolSelectorProps) {
    return (
        <div className="tool-selector-container">
            <select
                className="tool-selector"
                name="tools"
                id="tools"
                aria-label="Tool"
                value={selectedToolId}
                onChange={(e) => setSelectedToolId(e.target.value)}
            >
                {catalog.map((catalogItem) => (
                    <option
                        key={catalogItem.id}
                        value={catalogItem.id}
                    >
                        {isToolAvailable(catalogItem.id)
                            ? catalogItem.title
                            : `${catalogItem.title} (coming soon)`}
                    </option>
                ))}
            </select>
            <span className="tool-selector-arrow" aria-hidden="true">
                ❯
            </span>
        </div>
    )
}

export default ToolSelector