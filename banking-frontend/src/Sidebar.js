import React from "react";
import "./Sidebar.css";
function Sidebar({ onLogout }) {
    return (
        <div className="sidebar">
           <ul>
            <li onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
    🏠 Dashboard
</li>
            <li onClick={() => document.getElementById("profile").scrollIntoView({ behavior: "smooth" })}>
    👤 My Profile
</li>
    <li onClick={() => document.getElementById("deposit").scrollIntoView({ behavior: "smooth" })}>
        💰 Deposit
    </li>

    <li onClick={() => document.getElementById("withdraw").scrollIntoView({ behavior: "smooth" })}>
        💸 Withdraw
    </li>

    <li onClick={() => document.getElementById("transfer").scrollIntoView({ behavior: "smooth" })}>
        🔄 Transfer
    </li>

    <li onClick={() => document.getElementById("transactions").scrollIntoView({ behavior: "smooth" })}>
        📄 Transactions
    </li>

    <li onClick={onLogout}>🚪 Logout</li>
</ul>
        </div>
    );
}

export default Sidebar;