import { useState } from "react";
import { NavLink, useLocation, useMatch } from "react-router-dom";
import "./NavItem.css"

interface NavItemProps {
    title: string
    description: string
    /** Where the tab goes before the section has been visited. */
    path: string
    /** Pattern for when the tab counts as selected, e.g. "/workshop/:toolId". */
    matchPath?: string;
    /** Return to the last page visited in this section instead of `path`. */
    rememberLast?: boolean;
}

function NavItem(props: NavItemProps) {
    const location = useLocation();
    const isExtraMatch = useMatch(props.matchPath ?? props.path);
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
