import React, { useState } from 'react';
import api from '../../services/api';
import './EmployeeComponents.css';

export default function ApplyLeave() {
  const [formData, setFormData] = useState({
    leave_type: 'casual_leave',
    start_date: '',
    end_date: '',
    reason: ''
  });
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  const user = JSON.parse(localStorage.getItem('user'));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await api.post('/employee/apply-leave', formData);
      setMessage({ type: 'success', text: 'Leave request submitted successfully!' });
      setFormData({
        leave_type: 'casual_leave',
        start_date: '',
        end_date: '',
        reason: ''
      });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.detail || 'Failed to submit leave request'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="apply-leave-container">
      <div className="apply-leave-header">
        <div className="apply-leave-icon">📝</div>
        <h2 className="apply-leave-title">Apply for Leave</h2>
        <p className="apply-leave-subtitle">Fill in the details below to submit your leave request</p>
      </div>
  
      {message.text && (
        <div className={`message-box message-${message.type}`}>
          <span className="message-icon">
            {message.type === 'success' ? '✅' : '⚠️'}
          </span>
          <span className="message-text">{message.text}</span>
        </div>
      )}
  
      <form onSubmit={handleSubmit} className="leave-form">
        <div className="form-group">
          <label className="form-label">
            <span className="label-icon">📋</span>
            Leave Type
          </label>
          <select
            value={formData.leave_type}
            onChange={(e) => setFormData({ ...formData, leave_type: e.target.value })}
            className="form-select"
            required
          >
            <option value="casual_leave">Casual Leave</option>
            <option value="earned_leave">Earned Leave</option>
            {user?.gender === 'female' && (
              <option value="menstrual_leave">Menstrual Leave</option>
            )}
          </select>
        </div>
  
        <div className="dates-grid">
          <div className="form-group">
            <label className="form-label">
              <span className="label-icon">📅</span>
              Start Date
            </label>
            <input
              type="date"
              value={formData.start_date}
              onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
              className="form-input"
              required
            />
          </div>
  
          <div className="form-group">
            <label className="form-label">
              <span className="label-icon">📅</span>
              End Date
            </label>
            <input
              type="date"
              value={formData.end_date}
              min={formData.start_date}
              onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
              className="form-input"
              required
            />
          </div>
        </div>
  
        <div className="form-group">
          <label className="form-label">
            <span className="label-icon">💬</span>
            Reason
          </label>
          <textarea
            value={formData.reason}
            onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
            className="form-textarea"
            placeholder="Please provide a reason for your leave..."
            required
          ></textarea>
        </div>
  
        <button
          type="submit"
          disabled={loading}
          className="submit-button"
        >
          {loading ? (
            <>
              <span className="button-spinner"></span>
              Submitting...
            </>
          ) : (
            <>
              <span className="button-icon"></span>
              Submit Leave Request
            </>
          )}
        </button>
      </form>
  
      <div className="info-box">
        <div className="info-title">
          <span>ℹ️</span>
          Important Notes
        </div>
        <ul className="info-list">
          <li>Leave requests are subject to manager approval</li>
          <li>Please apply for leave at least 2 days in advance</li>
          <li>Check your leave balance before applying</li>
        </ul>
      </div>
    </div>
  );
}