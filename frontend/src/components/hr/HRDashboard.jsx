// src/components/hr/HRDashboard.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import './HRDashboard.css';

export default function HRDashboard() {
  const [stats, setStats] = useState(null);
  const [pendingLeaves, setPendingLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showLeaves, setShowLeaves] = useState(false);
  const [processingLeave, setProcessingLeave] = useState(null);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user')) || { full_name: 'HR Admin' };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get('/hr/dashboard-stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingLeaves = async () => {
    try {
      const response = await api.get('/hr/pending-leaves');
      setPendingLeaves(response.data);
      setShowLeaves(true);
    } catch (error) {
      console.error('Error fetching pending leaves:', error);
    }
  };

  const handleApprove = async (leaveId) => {
    if (!window.confirm('Are you sure you want to approve this leave?')) return;
    
    setProcessingLeave(leaveId);
    try {
      await api.put(`/hr/approve-leave/${leaveId}`, { comments: 'Approved by HR' });
      alert('Leave approved successfully!');
      fetchPendingLeaves();
      fetchStats();
    } catch (error) {
      alert('Failed to approve leave: ' + (error.response?.data?.detail || 'Unknown error'));
    } finally {
      setProcessingLeave(null);
    }
  };

  const handleReject = async (leaveId) => {
    const reason = prompt('Please provide a reason for rejection:');
    if (!reason) return;
    
    setProcessingLeave(leaveId);
    try {
      await api.put(`/hr/reject-leave/${leaveId}`, { comments: reason });
      alert('Leave rejected successfully!');
      fetchPendingLeaves();
      fetchStats();
    } catch (error) {
      alert('Failed to reject leave: ' + (error.response?.data?.detail || 'Unknown error'));
    } finally {
      setProcessingLeave(null);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <div className="hr-dashboard-wrapper">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-content">
          <div className="navbar-brand">
            <div className="brand-icon">👔</div>
            <div className="brand-text">
              <div className="brand-title">HR Portal</div>
              <div className="brand-subtitle">Human Resources</div>
            </div>
          </div>
          
          <div className="navbar-actions">
            <div className="user-info">
              <div className="user-avatar">
                {user.full_name?.charAt(0).toUpperCase() || 'H'}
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
        <h2 className="page-title">Dashboard Overview</h2>
        
        {loading ? (
          <div className="loading-container">
            <div className="spinner-large"></div>
            <p>Loading statistics...</p>
          </div>
        ) : (
          <>
            {/* Stats Grid */}
            <div className="stats-grid">
              <div className="stat-card blue">
                <div className="stat-icon">👥</div>
                <div className="stat-content">
                  <div className="stat-value">{stats?.total_employees || 0}</div>
                  <div className="stat-label">Total Employees</div>
                </div>
              </div>

              <div className="stat-card green">
                <div className="stat-icon">👨‍💼</div>
                <div className="stat-content">
                  <div className="stat-value">{stats?.total_managers || 0}</div>
                  <div className="stat-label">Total Managers</div>
                </div>
              </div>

              <div 
                className="stat-card yellow clickable"
                onClick={fetchPendingLeaves}
              >
                <div className="stat-icon">⏳</div>
                <div className="stat-content">
                  <div className="stat-value">{stats?.pending_leaves || 0}</div>
                  <div className="stat-label">Pending Leaves</div>
                  <div className="stat-action">Click to view</div>
                </div>
              </div>

              <div className="stat-card red">
                <div className="stat-icon">🏖️</div>
                <div className="stat-content">
                  <div className="stat-value">{stats?.on_leave_today || 0}</div>
                  <div className="stat-label">On Leave Today</div>
                </div>
              </div>
            </div>

            {/* Pending Leaves Section */}
            {showLeaves && (
              <div className="leaves-section">
                <div className="section-header">
                  <h3 className="section-title">Pending Leave Approvals</h3>
                  <button
                    onClick={() => setShowLeaves(false)}
                    className="close-button"
                  >
                    ✕
                  </button>
                </div>

                {pendingLeaves.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">✅</div>
                    <p>No pending leave requests</p>
                  </div>
                ) : (
                  <div className="leaves-grid">
                    {pendingLeaves.map((leave) => (
                      <div key={leave.id} className="leave-card">
                        <div className="leave-header">
                          <div className="employee-info">
                            <div className="employee-avatar">
                              {leave.employee_name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <h4 className="employee-name">{leave.employee_name}</h4>
                              <p className="employee-id">ID: {leave.employee_id}</p>
                            </div>
                          </div>
                          <div className="leave-type-badge">
                            {leave.leave_type.replace('_', ' ')}
                          </div>
                        </div>

                        <div className="leave-details">
                          <div className="detail-item">
                            <span className="detail-icon">📅</span>
                            <span className="detail-text">
                              {new Date(leave.start_date).toLocaleDateString()} - {new Date(leave.end_date).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="detail-item">
                            <span className="detail-icon">⏱️</span>
                            <span className="detail-text">{leave.days_count} days</span>
                          </div>
                          <div className="detail-item">
                            <span className="detail-icon">📝</span>
                            <span className="detail-text">{leave.reason}</span>
                          </div>
                          <div className="detail-item">
                            <span className="detail-icon">🕐</span>
                            <span className="detail-text">
                              {new Date(leave.created_at).toLocaleString()}
                            </span>
                          </div>
                        </div>

                        <div className="leave-actions">
                          <button
                            onClick={() => handleApprove(leave.id)}
                            disabled={processingLeave === leave.id}
                            className="action-button approve"
                          >
                            {processingLeave === leave.id ? '⏳' : '✓'} Approve
                          </button>
                          <button
                            onClick={() => handleReject(leave.id)}
                            disabled={processingLeave === leave.id}
                            className="action-button reject"
                          >
                            {processingLeave === leave.id ? '⏳' : '✕'} Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Quick Actions */}
            <div className="quick-actions-section">
              <h3 className="section-title">Quick Actions</h3>
              <div className="actions-grid">
                <button
                  onClick={() => navigate('/hr/employees')}
                  className="action-card blue"
                >
                  <span className="action-icon">👥</span>
                  <span className="action-text">View All Employees</span>
                </button>
                <button
                  onClick={() => navigate('/hr/add-employee')}
                  className="action-card green"
                >
                  <span className="action-icon">➕</span>
                  <span className="action-text">Add New Employee</span>
                </button>
                <button
                  onClick={() => navigate('/hr/stats')}
                  className="action-card purple"
                >
                  <span className="action-icon">📊</span>
                  <span className="action-text">Detailed Statistics</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}