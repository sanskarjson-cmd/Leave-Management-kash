import React from "react";

function Sidebar() {
  return (
    <div style={{ width: "200px", background: "#eee", height: "100vh", padding: "10px" }}>
      <ul>
        <li>Dashboard</li>
        <li>Employees</li>
        <li>Leaves</li>
        <li>Reports</li>
      </ul>
    </div>
  );
}

export default Sidebar;
