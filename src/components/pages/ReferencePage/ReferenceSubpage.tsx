import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import "./ReferencePage.css";

interface ReferenceSubpageProps {
    title: string;
    intro: string;
    children: ReactNode;
}

/** Shared frame for the reference subpages: back link, title and intro. */
function ReferenceSubpage({ title, intro, children }: ReferenceSubpageProps) {
    return (
        <section className="reference-page reference-subpage">
            <Link to="/learn" className="reference-back">← Learn</Link>
            <h1>{title}</h1>
            <p className="reference-intro">{intro}</p>
            {children}
        </section>
    );
}

export default ReferenceSubpage;
