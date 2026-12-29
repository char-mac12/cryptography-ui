import { useState } from "react";
import { NavLink, matchPath, useLocation } from "react-router-dom";
import "./NavItem.css"

interface NavItemProps {
    title: string
    description: string
    /** Where the tab goes before the section has been visited. */
    path: string
    /** Pattern(s) for when the tab counts as selected, e.g. "/workshop/:toolId". */
    matchPath?: string | string[];
    /** Return to the last page visited in this section instead of `path`. */
    rememberLast?: boolean;
}

function NavItem(props: NavItemProps) {
    const location = useLocation();
    const patterns = [props.matchPath ?? props.path].flat();
    const isExtraMatch = patterns.some(pattern => matchPath(pattern, location.pathname) !== null);
    const [lastPath, setLastPath] = useState(props.path);

    if (props.rememberLast && isExtraMatch && location.pathname !== lastPath) {
        setLastPath(location.pathname);
    }

    return (
        <NavLink
            className={({ isActive }) =>
                isActive || isExtraMatch
                    ? "nav-item selected"
                    : "nav-item"
            }
            to={props.rememberLast ? lastPath : props.path}
        >
            <h3>{props.title}</h3>
            <p>{props.description}</p>
        </NavLink>
    )
}

export default NavItem
