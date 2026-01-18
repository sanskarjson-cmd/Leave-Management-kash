import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import './HRComponents.css';

export default function EmployeeStats() {
  const [stats, setStats] = useState(null);
  const [leaveStats, setLeaveStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [dashboard, employeesRes] = await Promise.all([
        api.get('/hr/dashboard-stats'),
        api.get('/hr/employees')
      ]);

      const employees = employeesRes.data;

      const byRole = employees.reduce((acc, e) => {
        acc[e.role] = (acc[e.role] || 0) + 1;
        return acc;
      }, {});

      const byGender = employees.reduce((acc, e) => {
        acc[e.gender] = (acc[e.gender] || 0) + 1;
        return acc;
      }, {});

      setStats(dashboard.data);
      setLeaveStats({ byRole, byGender });

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="stats-wrapper">Loading stats...</div>;
  }

  return (
    <div className="stats-wrapper">
      <div className="stats-content">

        <div className="stats-header">
          <h1 className="stats-title">HR Analytics</h1>
          <button className="btn-back" onClick={() => navigate('/hr')}>
            Back
          </button>
        </div>

        {/* MAIN STATS */}
        <div className="stats-grid-main">
          <div className="stat-card-large">
            <div className="stat-card-icon-large blue">👥</div>
            <p className="stat-label-large">Total Employees</p>
            <p className="stat-value-large">{stats.total_employees}</p>
          </div>

          <div className="stat-card-large">
            <div className="stat-card-icon-large green">🧑‍💼</div>
            <p className="stat-label-large">Managers</p>
            <p className="stat-value-large">{stats.total_managers}</p>
          </div>

          <div className="stat-card-large">
            <div className="stat-card-icon-large orange">📄</div>
            <p className="stat-label-large">Pending Leaves</p>
            <p className="stat-value-large">{stats.pending_leaves}</p>
          </div>

          <div className="stat-card-large">
            <div className="stat-card-icon-large purple">🏖️</div>
            <p className="stat-label-large">On Leave Today</p>
            <p className="stat-value-large">{stats.on_leave_today}</p>
          </div>
        </div>

        {/* DISTRIBUTION */}
        <div className="distribution-grid">

          <div className="distribution-card">
            <h3 className="distribution-title">Employees by Role</h3>
            <div className="distribution-items">
              <div className="distribution-item">
                <span className="distribution-item-label">HR</span>
                <span className="distribution-item-value">
                  {leaveStats.byRole?.hr || 0}
                </span>
              </div>
              <div className="distribution-item">
                <span className="distribution-item-label">Managers</span>
                <span className="distribution-item-value">
                  {leaveStats.byRole?.manager || 0}
                </span>
              </div>
              <div className="distribution-item">
                <span className="distribution-item-label">Employees</span>
                <span className="distribution-item-value">
                  {leaveStats.byRole?.employee || 0}
                </span>
              </div>
            </div>
          </div>

          <div className="distribution-card">
            <h3 className="distribution-title">Employees by Gender</h3>
            <div className="distribution-items">
              <div className="distribution-item">
                <span className="distribution-item-label">Male</span>
                <span className="distribution-item-value">
                  {leaveStats.byGender?.male || 0}
                </span>
              </div>
              <div className="distribution-item">
                <span className="distribution-item-label">Female</span>
                <span className="distribution-item-value">
                  {leaveStats.byGender?.female || 0}
                </span>
              </div>
              <div className="distribution-item">
                <span className="distribution-item-label">Other</span>
                <span className="distribution-item-value">
                  {leaveStats.byGender?.other || 0}
                </span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
