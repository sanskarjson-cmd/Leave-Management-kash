// src/components/employee/EmployeeDashboard.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LeaveBalance from './LeaveBalance';
import ApplyLeave from './ApplyLeave';
import LeaveHistory from './LeaveHistory';
import './EmployeeDashboard.css';

export default function EmployeeDashboard() {
  const [activeTab, setActiveTab] = useState('balance');
  const user = JSON.parse(localStorage.getItem('user')) || { full_name: 'Employee' };
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <div className="employee-dashboard-wrapper">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-content">
          <div className="navbar-brand">
            <div className="brand-icon">👤</div>
            <div className="brand-text">
              <div className="brand-title">Employee Portal</div>
              <div className="brand-subtitle">Leave Management</div>
            </div>
          </div>
          
          <div className="navbar-actions">
            <div className="user-info">
              <div className="user-avatar">
                {user.full_name?.charAt(0).toUpperCase() || 'E'}
              </div>
              <div className="user-details">
                <span className="welcome-text">Welcome back,</span>
                <span className="user-name">{user.full_name}</span>
              </div>
            </div>
            
            <button onClick={handleLogout} className="logout-button">
              🚪 Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Dashboard Content */}
      <div className="dashboard-container">
        {/* Tab Navigation */}
        <div className="tab-container">
          <div className="tab-navigation">
            <button
              onClick={() => setActiveTab('balance')}
              className={`tab-button ${activeTab === 'balance' ? 'active' : ''}`}
            >
              <span>💼</span> Leave Balance
            </button>
            <button
              onClick={() => setActiveTab('apply')}
              className={`tab-button ${activeTab === 'apply' ? 'active' : ''}`}
            >
              <span>📝</span> Apply Leave
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`tab-button ${activeTab === 'history' ? 'active' : ''}`}
            >
              <span>📋</span> Leave History
            </button>
          </div>

          <div className="tab-content">
            {activeTab === 'balance' && <LeaveBalance />}
            {activeTab === 'apply' && <ApplyLeave />}
            {activeTab === 'history' && <LeaveHistory />}
          </div>
        </div>
      </div>
    </div>
  );
}