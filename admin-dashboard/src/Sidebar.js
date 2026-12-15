import React from "react";
import "./Sidebar.css";
function Sidebar() {
  return (
    <div className="Sidebar">
      <h2>Admin panel</h2>
      <ul>
        <li onClick={() => window.location.reload()}>
          Dashboard
        </li>
        <li onClick={() => document.getElementById("users").scrollIntoView({ behavior: "smooth" })}>
          Users
        </li>
        <li onClick={() => document.getElementById("products").scrollIntoView({ behavior: "smooth" })}>
          Products
        </li>
        <li>Orders</li>
        <li onClick={() => document.getElementById("settings").scrollIntoView({ behavior: "smooth" })}>
          Settings
        </li>
      </ul>
    </div>

  );
}
export default Sidebar;
