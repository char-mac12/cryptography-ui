import { useState } from "react";
import { Link } from "react-router-dom";
import "./DefinitionsPage.css";
import ReferenceSubpage from "../ReferenceSubpage";
import { DEFINITIONS } from "../../../../data/definitions";

const SORTED = [...DEFINITIONS].sort((a, b) => a.term.localeCompare(b.term));

function DefinitionsPage() {
    const [query, setQuery] = useState("");

    const search = query.trim().toLowerCase();
    const matches = SORTED.filter(entry =>
        !search || entry.term.toLowerCase().includes(search) || entry.definition.toLowerCase().includes(search)
    );
    const letters = [...new Set(matches.map(entry => entry.term[0].toUpperCase()))];

    return (
        <ReferenceSubpage
            title="Definitions"
            intro="The words codebreakers use, from plaintext to public keys. Search by term or by anything in its explanation."
        >
            <div className="definitions-search">
                <label htmlFor="definitions-search">Search</label>
                <input
                    id="definitions-search"
                    type="search"
                    placeholder="e.g. frequency, Enigma, key..."
                    value={query}
                    onChange={event => setQuery(event.target.value)}
                />
                <span>{matches.length} of {SORTED.length} terms</span>
            </div>

            {letters.length > 1 && (
                <nav className="definitions-index" aria-label="Jump to letter">
                    {letters.map(letter => <a key={letter} href={`#definitions-${letter}`} onClick={event => {
                        // The app uses hash routing, so scroll manually rather than changing the hash.
                        event.preventDefault();
                        document.getElementById(`definitions-${letter}`)?.scrollIntoView({ behavior: "smooth" });
                    }}>{letter}</a>)}
                </nav>
            )}

            {matches.length === 0 && <p className="reference-empty">No terms match "{query}".</p>}

            {letters.map(letter => (
                <section key={letter} id={`definitions-${letter}`} className="definitions-group">
                    <h2>{letter}</h2>
                    <dl>
                        {matches.filter(entry => entry.term[0].toUpperCase() === letter).map(entry => (
                            <div key={entry.term} className="definition">
                                <dt>{entry.term}</dt>
                                <dd>
                                    {entry.definition}
                                    {entry.link && (
                                        <Link to={entry.link.path} className="definition-link">{entry.link.label} →</Link>
                                    )}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </section>
            ))}
        </ReferenceSubpage>
    );
}

export default DefinitionsPage;
