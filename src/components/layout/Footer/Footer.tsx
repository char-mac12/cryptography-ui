import { Link } from "react-router-dom";
import logo from '../../../assets/crypto.png'
import './Footer.css'
import { catalog } from '../../../data/catalog'
import { isToolAvailable } from '../../pages/WorkshopPage/WorkshopTool/availableTools'
import { clearSavedWork } from '../../pages/Shared/usePersistentState'

const availableToolCount = catalog.filter(tool => isToolAvailable(tool.id)).length

function clearAndReload() {
    if (!window.confirm("Clear all the text and settings this site has saved in your browser?")) return;
    clearSavedWork();
    // Reload so pages that are open in the background start empty too.
    window.location.reload();
}

function Footer() {
    return (
        <footer className="footer">
            <div className="footer-main">
                <div className="site-identity-section">
                    <div className="identity-header">
                        <div className="logo">
                            <img src={logo} alt="Cryptography Guide logo" />
                        </div>
                    <h3>Cryptography Guide</h3>
                    </div>
                    <p>A reference and interactive toolkit for classical and modern cryptography.</p>
                </div>
                <div className="nav-section">
                    <h4>Tools</h4>
                    <Link to="/catalog">
                        Cipher Catalog
                    </Link>
                    <p></p>
                    <Link to="/workshop/caesar">
                        Workshop
                    </Link>
                    <p></p>
                    <Link to="/analysis/frequency-analysis">
                        Analysis
                    </Link>
                    <p></p>
                    <Link to="/puzzles">
                        Puzzles
                    </Link>
                    <p></p>
                    <Link to="/reference">
                        Reference
                    </Link>
                </div>
                <div className="about-section">
                    <h4>About</h4>
                    <p>§ Built for education</p>
                    <p>§ Step-by-step cipher breakdowns</p>
                    <p>§ {availableToolCount} interactive tools</p>
                </div>
            </div>
            <div className="footer-bottom">
                <p>2026 Cryptography Guide</p>
                <p>MIT License</p>
                <button type="button" className="footer-clear" onClick={clearAndReload}>Clear saved work</button>
                <p>v{__APP_VERSION__}</p>
            </div>
        </footer>
    )
}

export default Footer