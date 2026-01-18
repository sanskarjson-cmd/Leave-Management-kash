import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import './EmployeeComponents.css';

export default function LeaveHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await api.get('/employee/leave-history');
      setHistory(response.data);
      setError('');
    } catch (error) {
      console.error('Error fetching history:', error);
      setError('Failed to fetch leave history');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const formatLeaveType = (type) => {
    return type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  if (loading) return <div className="text-center py-8">Loading leave history...</div>;

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        {error}
      </div>
    );
  }

  return (
    <div className="leave-history-container">
      <div className="history-header">
        <h2 className="history-title">📋 Leave History</h2>
      </div>
  
      {loading && (
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading leave history...</p>
        </div>
      )}
  
      {error && (
        <div className="error-state">
          {error}
        </div>
      )}
  
      {!loading && !error && history.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <p>No leave requests found</p>
        </div>
      )}
  
      {!loading && !error && history.length > 0 && (
        <div className="history-table-wrapper">
          <table className="history-table">
            <thead>
              <tr>
                <th>Leave Type</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Days</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Applied On</th>
              </tr>
            </thead>
            <tbody>
              {history.map((item) => (
                <tr key={item.id}>
                  <td className="leave-type-cell">
                    {formatLeaveType(item.leave_type)}
                  </td>
                  <td className="date-cell">
                    {new Date(item.start_date).toLocaleDateString()}
                  </td>
                  <td className="date-cell">
                    {new Date(item.end_date).toLocaleDateString()}
                  </td>
                  <td className="days-cell">{item.days_count}</td>
                  <td className="reason-cell">
                    <div className="reason-text" title={item.reason}>
                      {item.reason}
                    </div>
                  </td>
                  <td>
                    <span className={`status-badge status-${item.status}`}>
                      {item.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="applied-date-cell">
                    {new Date(item.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}