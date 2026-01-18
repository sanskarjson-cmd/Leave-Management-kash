import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import './EmployeeComponents.css';

export default function LeaveBalance() {
  const [balance, setBalance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    fetchBalance();
  }, []);

  const fetchBalance = async () => {
    try {
      const response = await api.get('/employee/leave-balance');
      setBalance(response.data);
      setError('');
    } catch (error) {
      console.error('Error fetching balance:', error);
      setError(error.response?.data?.detail || 'Failed to fetch leave balance');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center py-8">Loading leave balance...</div>;

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        {error}
      </div>
    );
  }

  return (
    <div className="balance-container">
      <div className="balance-header">
        <h2 className="balance-title">💼 Your Leave Balance</h2>
        <p className="balance-subtitle">Current quarter balance overview</p>
      </div>
  
      {loading && (
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading leave balance...</p>
        </div>
      )}
  
      {error && (
        <div className="error-state">
          {error}
        </div>
      )}
  
      {!loading && !error && balance && (
        <>
          <div className="balance-grid">
            <div className="balance-card">
              <div className="card-icon">🏖️</div>
              <div className="card-header">
                <h3 className="card-title">Casual Leave</h3>
                <div className="card-value">{balance.casual_leave || 0}</div>
                <p className="card-label">Available days</p>
              </div>
            </div>
  
            <div className="balance-card">
              <div className="card-icon">✨</div>
              <div className="card-header">
                <h3 className="card-title">Earned Leave</h3>
                <div className="card-value">{balance.earned_leave || 0}</div>
                <p className="card-label">Current quarter</p>
                {balance.carried_forward_el > 0 && (
                  <div className="card-extra">
                    <span className="extra-badge">+{balance.carried_forward_el}</span>
                    carried forward
                  </div>
                )}
              </div>
            </div>
  
            {user?.gender === 'female' && (
              <div className="balance-card">
                <div className="card-icon">🌸</div>
                <div className="card-header">
                  <h3 className="card-title">Menstrual Leave</h3>
                  <div className="card-value">{balance.menstrual_leave || 0}</div>
                  <p className="card-label">Available this quarter</p>
                </div>
              </div>
            )}
          </div>
  
          <div className="period-info">
            <div className="period-header">
              <div className="period-icon">📊</div>
              <h4 className="period-title">Current Period</h4>
            </div>
            <div className="period-details">
              <div className="detail-row">
                <span className="detail-label">Quarter</span>
                <span className="detail-value">{balance.quarter} {balance.year}</span>
              </div>
            </div>
            <div className="notes-section">
              <div className="notes-title">
                <span>💡</span>
                Quick Info
              </div>
              <ul className="notes-list">
                <li>Casual leave resets quarterly</li>
                <li>Earned leave carries forward</li>
                <li>Apply for leave in advance</li>
              </ul>
            </div>
          </div>
        </>
      )}
    </div>
  );
}