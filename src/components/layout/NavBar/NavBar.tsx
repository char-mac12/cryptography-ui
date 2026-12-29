import "./NavBar.css";
import NavItem from "./NavItem/NavItem";

function NavBar() {
    return (
        <nav className="navigation-bar" aria-label="Main">
            <NavItem
                title="Tool Catalog"
                description="Browse ciphers and tools"
                path="/catalog"
            />

            <NavItem
                title="Workshop"
                description="Encrypt and decrypt messages"
                path="/workshop/caesar"
                matchPath="/workshop/:toolId"
                rememberLast
            />

            <NavItem 
                title="Analysis"
                description="Find patterns in ciphertext"
                path="/analysis/frequency-analysis"
                matchPath="/analysis/:analysisId"
                rememberLast
            />

            <NavItem
                title="Detector"
                description="Identify possible ciphers"
                path="/detector"
            />

            <NavItem
                title="Puzzles"
                description="Crack messages with hints"
                path="/puzzles"
                matchPath="/puzzles/*"
                rememberLast
            />

            <NavItem
                title="Learn"
                description="Guided lessons and reference"
                path="/learn"
                matchPath={["/learn/*", "/reference/*"]}
                rememberLast
            />
        </nav>
    )
}

export default NavBar;