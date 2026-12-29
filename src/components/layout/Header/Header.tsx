import logo from '../../../assets/crypto.png'
import './Header.css'
import ThemeToggle from '../ThemeToggle/ThemeToggle'
import { catalog } from '../../../data/catalog'
import { isToolAvailable } from '../../pages/WorkshopPage/WorkshopTool/availableTools'

const availableTools = catalog.filter(tool => isToolAvailable(tool.id))
const categoryCount = new Set(availableTools.map(tool => tool.category)).size

function Header() {
    return (
        <header className="header">
            <div className="header-left">
                <div className="logo">
                    <img src={logo} alt="Cryptography Guide logo" />
                </div>
                <div className="site-identity">
                    <h1>Cryptography Guide</h1>
                    <p>CRYPTOGRAPHY TOOLS & ANALYSIS</p>
                </div>
            </div>

            <div className="header-divider"></div>
            
            <div className="status-info">
                <span>{availableTools.length} tools · {categoryCount} categories</span>
            </div>

            <ThemeToggle />
        </header>
    )
}

export default Header