import { Activity } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ToolSelector from "./ToolSelector/ToolSelector";
import WorkshopTool from "./WorkshopTool/WorkshopTool";
import ReferencePanel from "../Shared/ReferencePanel/ReferencePanel";
import { catalog } from "../../../data/catalog";
import ErrorBoundary from "../Shared/ErrorBoundary/ErrorBoundary";
import { useVisited } from "../Shared/useVisited";
import ShareButton from "../Shared/ShareButton/ShareButton";
import './WorkshopPage.css'

function WorkshopPage() {   
    const { toolId } = useParams();
    const navigate = useNavigate();
    // Tools you've opened stay mounted (hidden), so switching back keeps your text.
    const visited = useVisited(toolId);

    const selectedTool = catalog.find(
        (catalogItem) => catalogItem.id === toolId
    );

    if (!selectedTool) {
        return <p>Tool not found</p>
    }

    return (
        <section className="workshop-page">
            <div className="workshop-content">
                <div className="workshop-main">
                    <h1>Workshop</h1>
                    <div className="tool-picker-row">
                        <ToolSelector
                            selectedToolId={toolId ?? ""}
                            setSelectedToolId={(id) => navigate(`/workshop/${id}`)}
                        />
                        <ShareButton />
                    </div>
                    {visited.map(id => {
                        const tool = catalog.find(item => item.id === id);
                        if (!tool) return null;

                        return (
                            <Activity key={id} mode={id === selectedTool.id ? "visible" : "hidden"}>
                                <ErrorBoundary label={tool.title}>
                                    <WorkshopTool tool={tool} />
                                </ErrorBoundary>
                            </Activity>
                        );
                    })}
                </div>
            </div>
            <ReferencePanel />
        </section>
    )
}

export default WorkshopPage