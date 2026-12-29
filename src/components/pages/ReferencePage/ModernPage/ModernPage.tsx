import { NavLink, Navigate, useParams } from "react-router-dom";
import ReferenceSubpage from "../ReferenceSubpage";
import { MODERN_DEMOS } from "../../../../data/modernDemos";
import OneTimePadDemo from "./OneTimePadDemo";
import DiffieHellmanDemo from "./DiffieHellmanDemo";
import RsaDemo from "./RsaDemo";
import HashDemo from "./HashDemo";
import "./ModernPage.css";

const DEMOS = {
    "one-time-pad": OneTimePadDemo,
    "diffie-hellman": DiffieHellmanDemo,
    "rsa": RsaDemo,
    "hashing": HashDemo,
};

function ModernPage() {
    const { demoId } = useParams();
    const Demo = DEMOS[demoId as keyof typeof DEMOS];
    if (!Demo) return <Navigate to="/reference/modern/one-time-pad" replace />;

    return (
        <ReferenceSubpage
            title="Modern Cryptography"
            intro="The ideas behind today's encryption, from the one-time pad to public keys and hashes, as small interactive demos."
        >
            <p className="modern-warning" role="note">
                <strong>Teaching demos only.</strong> These use tiny numbers and skip the safeguards real systems need. Don't use them to protect anything.
            </p>
            <nav className="modern-tabs" aria-label="Demos">
                {MODERN_DEMOS.map(demo => (
                    <NavLink key={demo.id} to={`/reference/modern/${demo.id}`} className={({ isActive }) => isActive ? "active" : undefined}>
                        {demo.title}
                    </NavLink>
                ))}
            </nav>
            <Demo />
        </ReferenceSubpage>
    );
}

export default ModernPage;
