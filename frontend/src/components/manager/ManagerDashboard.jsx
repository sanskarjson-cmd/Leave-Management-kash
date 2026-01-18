// src/components/manager/ManagerDashboard.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import LeaveApprovals from './LeaveApprovals';
import TeamCalendar from './TeamCalendar';
import TeamMembers from './TeamMembers';
import './ManagerDashboard.css';

export default function ManagerDashboard() {
  const [activeTab, setActiveTab] = useState('approvals');
  const [stats, setStats] = useState({
    pendingApprovals: 0,
    approvedThisMonth: 0,
    teamMembers: 0,
    onLeaveToday: 0
  });
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem('user')) || { full_name: 'Manager' };
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardStats();
    // Refresh stats every 30 seconds
    const interval = setInterval(fetchDashboardStats, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardStats = async () => {
    try {
      // Fetch pending approvals
      const pendingResponse = await api.get('/manager/pending-requests');
      const pendingCount = pendingResponse.data.length;

      // Fetch team members
      const teamResponse = await api.get('/manager/team-members');
      const teamCount = teamResponse.data.length;

      // Fetch approved leaves this month
      const today = new Date();
      const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      
      const calendarResponse = await api.get('/manager/team-calendar', {
        params: {
          start_date: firstDayOfMonth.toISOString().split('T')[0],
          end_date: lastDayOfMonth.toISOString().split('T')[0]
        }
      });
      
      const approvedThisMonth = calendarResponse.data.length;

      // Fetch on leave today
      const todayStr = today.toISOString().split('T')[0];
      const todayLeaveResponse = await api.get('/manager/team-calendar', {
        params: {
          start_date: todayStr,
          end_date: todayStr
        }
      });
      
      // Count unique employees on leave today
      const uniqueEmployeesOnLeave = new Set(
        todayLeaveResponse.data.map(leave => leave.employee_id)
      ).size;

      setStats({
        pendingApprovals: pendingCount,
        approvedThisMonth: approvedThisMonth,
        teamMembers: teamCount,
        onLeaveToday: uniqueEmployeesOnLeave
      });
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <div className="dashboard-wrapper">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-content">
          <div className="navbar-brand">
            <div className="brand-icon">👨‍💼</div>
            <div className="brand-text">
              <div className="brand-title">Manager Portal</div>
              <div className="brand-subtitle">Leave Management</div>
            </div>
          </div>
          
          <div className="navbar-actions">
            <div className="user-info">
              <div className="user-avatar">
                {user.full_name?.charAt(0).toUpperCase() || 'M'}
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
        {/* Stats Cards */}
        {loading ? (
          <div className="stats-grid">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="stat-card skeleton">
                <div style={{ height: '150px' }} />
              </div>
            ))}
          </div>
        ) : (
          <div className="stats-grid">
            <div className="stat-card blue">
              <div className="stat-header">
                <div className="stat-icon">📋</div>
              </div>
              <div className="stat-value">{stats.pendingApprovals}</div>
              <div className="stat-label">Pending Approvals</div>
              <div className="stat-trend neutral">
                {stats.pendingApprovals > 0 
                  ? `${stats.pendingApprovals} request${stats.pendingApprovals !== 1 ? 's' : ''} awaiting` 
                  : 'All caught up! 🎉'}
              </div>
            </div>

            <div className="stat-card green">
              <div className="stat-header">
                <div className="stat-icon">✅</div>
              </div>
              <div className="stat-value">{stats.approvedThisMonth}</div>
              <div className="stat-label">Approved This Month</div>
              <div className="stat-trend up">Total approvals in {new Date().toLocaleString('default', { month: 'long' })}</div>
            </div>

            <div className="stat-card orange">
              <div className="stat-header">
                <div className="stat-icon">👥</div>
              </div>
              <div className="stat-value">{stats.teamMembers}</div>
              <div className="stat-label">Team Members</div>
              <div className="stat-trend neutral">Total team size</div>
            </div>

            <div className="stat-card purple">
              <div className="stat-header">
                <div className="stat-icon">📅</div>
              </div>
              <div className="stat-value">{stats.onLeaveToday}</div>
              <div className="stat-label">On Leave Today</div>
              <div className="stat-trend neutral">
                {stats.onLeaveToday === 0 
                  ? 'Full team available ✨' 
                  : `${stats.teamMembers - stats.onLeaveToday} available`}
              </div>
            </div>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="tab-container">
          <div className="tab-navigation">
            <button
              onClick={() => setActiveTab('approvals')}
              className={`tab-button ${activeTab === 'approvals' ? 'active' : ''}`}
            >
              <span>📝</span> Pending Approvals
              {stats.pendingApprovals > 0 && (
                <span className="badge-count">{stats.pendingApprovals}</span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('calendar')}
              className={`tab-button ${activeTab === 'calendar' ? 'active' : ''}`}
            >
              <span>📅</span> Team Calendar
            </button>
            <button
              onClick={() => setActiveTab('team')}
              className={`tab-button ${activeTab === 'team' ? 'active' : ''}`}
            >
              <span>👥</span> Team Members
              <span className="badge-count secondary">{stats.teamMembers}</span>
            </button>
          </div>

          <div className="tab-content">
            {activeTab === 'approvals' && <LeaveApprovals onApprovalChange={fetchDashboardStats} />}
            {activeTab === 'calendar' && <TeamCalendar />}
            {activeTab === 'team' && <TeamMembers />}
          </div>
        </div>
      </div>
    </div>
  );
}