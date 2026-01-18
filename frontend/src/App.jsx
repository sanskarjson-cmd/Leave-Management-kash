import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

// Pages & Components
import Home from "./pages/Home";
import Login from "./components/Login";
import ChangePassword from "./components/auth/ChangePassword";

import HRDashboard from "./components/hr/HRDashboard";
import EmployeeList from "./components/hr/EmployeeList";
import AddEmployee from "./components/hr/AddEmployee";
import EmployeeStats from "./components/hr/EmployeeStats";

import ManagerDashboard from "./components/manager/ManagerDashboard";
import LeaveApprovals from "./components/manager/LeaveApprovals";
import TeamCalendar from "./components/manager/TeamCalendar";
import TeamMembers from "./components/manager/TeamMembers";

import EmployeeDashboard from "./components/employee/EmployeeDashboard";
import LeaveBalance from "./components/employee/LeaveBalance";
import ApplyLeave from "./components/employee/ApplyLeave";
import LeaveHistory from "./components/employee/LeaveHistory";

import ProtectedRoute from "./components/common/ProtectedRoute";

function App() {
  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/change-password" element={<ChangePassword />} />
        <Route path="/" element={<Home />} />

        <Route path="/hr/*" element={<ProtectedRoute role="hr" />}>
          <Route path="" element={<HRDashboard />} />
          <Route path="employees" element={<EmployeeList />} />
          <Route path="add-employee" element={<AddEmployee />} />
          <Route path="stats" element={<EmployeeStats />} />
        </Route>

        <Route path="/manager/*" element={<ProtectedRoute role="manager" />}>
          <Route path="" element={<ManagerDashboard />} />
          <Route path="leave-approvals" element={<LeaveApprovals />} />
          <Route path="calendar" element={<TeamCalendar />} />
          <Route path="team-members" element={<TeamMembers />} />
        </Route>

        <Route path="/employee/*" element={<ProtectedRoute role="employee" />}>
          <Route path="" element={<EmployeeDashboard />} />
          <Route path="leave-balance" element={<LeaveBalance />} />
          <Route path="apply-leave" element={<ApplyLeave />} />
          <Route path="leave-history" element={<LeaveHistory />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;