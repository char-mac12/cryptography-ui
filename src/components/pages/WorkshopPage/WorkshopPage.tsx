import { Activity, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ToolSelector from "./ToolSelector/ToolSelector";
import WorkshopTool from "./WorkshopTool/WorkshopTool";
import ReferencePanel from "../Shared/ReferencePanel/ReferencePanel";
import { catalog } from "../../../data/catalog";
import ErrorBoundary from "../Shared/ErrorBoundary/ErrorBoundary";
import { useVisited } from "../Shared/useVisited";
import ShareButton from "../Shared/ShareButton/ShareButton";
import { handoffState } from "../Shared/handoff";
import { textToBring } from "./BringText/bringText";
import "./BringText/BringText.css";
import './WorkshopPage.css'

function WorkshopPage() {   
    const { toolId } = useParams();
    const navigate = useNavigate();
    // Tools you've opened stay mounted (hidden), so switching back keeps your text.
    const visited = useVisited(toolId);

    // When you switch tools, offer the ciphertext you were working on.
    const [shownTool, setShownTool] = useState(toolId);
    const [offer, setOffer] = useState<{ from: string; text: string } | null>(null);
    if (toolId !== shownTool) {
        setShownTool(toolId);
        const text = shownTool && toolId ? textToBring(shownTool, toolId) : null;
        setOffer(text && shownTool ? { from: shownTool, text } : null);
    }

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
                    {offer && (
                        <div className="bring-text">
                            <button
                                type="button"
                                onClick={() => {
                                    navigate(`/workshop/${selectedTool.id}`, { replace: true, state: handoffState(selectedTool.id, offer.text) });
                                    setOffer(null);
                                }}
                            >
                                Bring text from {catalog.find(item => item.id === offer.from)?.title ?? offer.from} →
                            </button>
                            <span className="bring-text-preview" aria-hidden="true">{offer.text}</span>
                        </div>
                    )}
                    <div onInput={() => setOffer(null)}>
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
            </div>
            <ReferencePanel />
        </section>
    )
}

export default WorkshopPage