import "./NavBar.css";
import NavItem from "./NavItem/NavItem";

function NavBar() {
    return (
        <nav className="navigation-bar">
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
            />

            <NavItem 
                title="Analysis"
                description="Find patterns in ciphertext"
                path="/analysis/frequency-analysis"
                matchPath="/analysis/:analysisId"
            />

            <NavItem
                title="Detector"
                description="Identify possible ciphers"
                path="/detector"
            />

            <NavItem
                title="Reference"
                description="Learn about cryptography"
                path="/reference"
            />
        </nav>
    )
}

export default NavBar;