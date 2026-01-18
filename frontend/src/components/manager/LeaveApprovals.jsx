// src/components/manager/LeaveApprovals.jsx
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import './LeaveApprovals.css';

export default function LeaveApprovals({ onApprovalChange }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [comments, setComments] = useState('');
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const response = await api.get('/manager/pending-requests');
      setRequests(response.data);
    } catch (error) {
      console.error('Error fetching requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    setProcessingId(id);
    try {
      await api.put(`/manager/approve-leave/${id}`, { comments });
      alert('Leave approved successfully! ✅');
      setSelectedRequest(null);
      setComments('');
      await fetchRequests();
      
      // Refresh dashboard stats
      if (onApprovalChange) {
        onApprovalChange();
      }
    } catch (error) {
      alert('Failed to approve leave ❌');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (id) => {
    setProcessingId(id);
    try {
      await api.put(`/manager/reject-leave/${id}`, { comments });
      alert('Leave rejected successfully! ✅');
      setSelectedRequest(null);
      setComments('');
      await fetchRequests();
      
      // Refresh dashboard stats
      if (onApprovalChange) {
        onApprovalChange();
      }
    } catch (error) {
      alert('Failed to reject leave ❌');
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner-large"></div>
        <p>Loading pending requests...</p>
      </div>
    );
  }

  return (
    <div className="approvals-container">
      <div className="approvals-header">
        <h2 className="approvals-title">📋 Pending Leave Approvals</h2>
        <div className="approvals-count">
          {requests.length} {requests.length === 1 ? 'Request' : 'Requests'}
        </div>
      </div>

      {requests.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">✅</div>
          <h3>All caught up!</h3>
          <p>No pending leave requests at the moment.</p>
        </div>
      ) : (
        <div className="approvals-grid">
          {requests.map((req) => (
            <div
              key={req.id}
              className={`approval-card ${selectedRequest === req.id ? 'expanded' : ''}`}
            >
              {/* Card Header */}
              <div className="approval-header">
                <div className="employee-section">
                  <div className="employee-avatar">
                    {req.employee_name.charAt(0).toUpperCase()}
                  </div>
                  <div className="employee-details">
                    <h3 className="employee-name">{req.employee_name}</h3>
                    <p className="employee-id">ID: {req.employee_id}</p>
                  </div>
                </div>
                <div className="leave-type-badge">
                  {req.leave_type.replace('_', ' ')}
                </div>
              </div>

              {/* Card Body */}
              <div className="approval-body">
                <div className="info-grid">
                  <div className="info-item">
                    <span className="info-icon">📅</span>
                    <div className="info-content">
                      <span className="info-label">Duration</span>
                      <span className="info-value">
                        {new Date(req.start_date).toLocaleDateString()} - {new Date(req.end_date).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="info-item">
                    <span className="info-icon">⏱️</span>
                    <div className="info-content">
                      <span className="info-label">Days</span>
                      <span className="info-value">{req.days_count} days</span>
                    </div>
                  </div>

                  <div className="info-item full-width">
                    <span className="info-icon">📝</span>
                    <div className="info-content">
                      <span className="info-label">Reason</span>
                      <span className="info-value">{req.reason}</span>
                    </div>
                  </div>

                  <div className="info-item full-width">
                    <span className="info-icon">🕐</span>
                    <div className="info-content">
                      <span className="info-label">Applied On</span>
                      <span className="info-value">
                        {new Date(req.created_at).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                {selectedRequest !== req.id && (
                  <div className="quick-actions">
                    <button
                      onClick={() => setSelectedRequest(req.id)}
                      className="action-btn approve-btn"
                      disabled={processingId === req.id}
                    >
                      {processingId === req.id ? '⏳' : '✓'} Approve
                    </button>
                    <button
                      onClick={() => setSelectedRequest(req.id)}
                      className="action-btn reject-btn"
                      disabled={processingId === req.id}
                    >
                      {processingId === req.id ? '⏳' : '✕'} Reject
                    </button>
                  </div>
                )}

                {/* Comments Section */}
                {selectedRequest === req.id && (
                  <div className="comments-section">
                    <label className="comments-label">
                      💬 Add Comments (Optional)
                    </label>
                    <textarea
                      value={comments}
                      onChange={(e) => setComments(e.target.value)}
                      className="comments-input"
                      rows="3"
                      placeholder="Add any comments or notes..."
                    ></textarea>
                    <div className="final-actions">
                      <button
                        onClick={() => handleApprove(req.id)}
                        disabled={processingId === req.id}
                        className="final-btn approve-final"
                      >
                        {processingId === req.id ? (
                          <>
                            <span className="spinner-small"></span> Processing...
                          </>
                        ) : (
                          <>✓ Confirm Approve</>
                        )}
                      </button>
                      <button
                        onClick={() => handleReject(req.id)}
                        disabled={processingId === req.id}
                        className="final-btn reject-final"
                      >
                        {processingId === req.id ? (
                          <>
                            <span className="spinner-small"></span> Processing...
                          </>
                        ) : (
                          <>✕ Confirm Reject</>
                        )}
                      </button>
                      <button
                        onClick={() => {
                          setSelectedRequest(null);
                          setComments('');
                        }}
                        className="final-btn cancel-btn"
                        disabled={processingId === req.id}
                      >
                        ↩ Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}