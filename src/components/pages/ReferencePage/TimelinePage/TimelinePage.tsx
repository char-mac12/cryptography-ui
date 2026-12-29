import { useState } from "react";
import { Link } from "react-router-dom";
import "./TimelinePage.css";
import ReferenceSubpage from "../ReferenceSubpage";
import { MODERN_DEMOS } from "../../../../data/modernDemos";
import { TIMELINE, TIMELINE_CATEGORIES, type TimelineCategory } from "../../../../data/timeline";
import { catalog } from "../../../../data/catalog";
import { analyses } from "../../../../data/analysis";

const ERAS = [
    { name: "Ancient world", until: 500 },
    { name: "Medieval & Renaissance", until: 1700 },
    { name: "Telegraph age", until: 1914 },
    { name: "World wars", until: 1946 },
    { name: "Computer age", until: Infinity },
];

const CATEGORY_IDS = Object.keys(TIMELINE_CATEGORIES) as TimelineCategory[];
const TOOL_TITLES = Object.fromEntries(catalog.map(tool => [tool.id, tool.title]));
const ANALYSIS_TITLES = Object.fromEntries(analyses.map(analysis => [analysis.id, analysis.title]));
const DEMO_TITLES: Record<string, string> = Object.fromEntries(MODERN_DEMOS.map(demo => [demo.id, demo.title]));

function eraOf(year: number) {
    return ERAS.find(era => year < era.until)!.name;
}

function TimelinePage() {
    const [shown, setShown] = useState<Set<TimelineCategory>>(new Set(CATEGORY_IDS));

    const toggle = (category: TimelineCategory) => {
        setShown(current => {
            const next = new Set(current);
            if (next.has(category)) next.delete(category); else next.add(category);
            return next;
        });
    };

    const events = [...TIMELINE].sort((a, b) => a.year - b.year).filter(event => shown.has(event.category));
    const eras = ERAS.map(era => ({ name: era.name, events: events.filter(event => eraOf(event.year) === era.name) }))
        .filter(era => era.events.length > 0);

    return (
        <ReferenceSubpage
            title="Timeline"
            intro="Nearly four thousand years of hiding messages and breaking them. Each advance in cryptography prompted a new way to break it, and each break prompted a stronger cipher. Filter by type, and follow the links to try the ciphers yourself."
        >
            <div className="timeline-filters" role="group" aria-label="Filter events">
                {CATEGORY_IDS.map(category => (
                    <button
                        key={category}
                        type="button"
                        className={`timeline-filter ${category}`}
                        aria-pressed={shown.has(category)}
                        onClick={() => toggle(category)}
                    >
                        {TIMELINE_CATEGORIES[category]}
                    </button>
                ))}
                <span className="timeline-count">{events.length} events</span>
            </div>

            {eras.length === 0 && <p className="reference-empty">Choose at least one type of event to show.</p>}

            {eras.map(era => (
                <section className="timeline-era" key={era.name} aria-label={era.name}>
                    <h2>{era.name}</h2>
                    <ol className="timeline">
                        {era.events.map(event => (
                            <li key={event.title} className={`timeline-event ${event.category}`}>
                                <span className="timeline-dot" aria-hidden="true" />
                                <div className="timeline-date">{event.date}</div>
                                <article>
                                    <span className="timeline-tag">{TIMELINE_CATEGORIES[event.category]}</span>
                                    <h3>{event.title}</h3>
                                    <p>{event.description}</p>
                                    {(event.toolId || event.analysisId || event.demoId) && (
                                        <div className="timeline-links">
                                            {event.toolId && (
                                                <Link to={`/workshop/${event.toolId}`}>Try {TOOL_TITLES[event.toolId]} →</Link>
                                            )}
                                            {event.analysisId && (
                                                <Link to={`/analysis/${event.analysisId}`}>{ANALYSIS_TITLES[event.analysisId]} →</Link>
                                            )}
                                            {event.demoId && (
                                                <Link to={`/reference/modern/${event.demoId}`}>Try the {DEMO_TITLES[event.demoId]} demo →</Link>
                                            )}
                                        </div>
                                    )}
                                </article>
                            </li>
                        ))}
                    </ol>
                </section>
            ))}
        </ReferenceSubpage>
    );
}

export default TimelinePage;
