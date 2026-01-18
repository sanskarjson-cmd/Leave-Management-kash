// src/components/manager/TeamCalendar.jsx
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import './TeamCalendar.css';

export default function TeamCalendar() {
  const [leaves, setLeaves] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState('calendar'); // 'calendar' or 'list'
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );

  useEffect(() => {
    fetchLeaves();
  }, [startDate, endDate]);

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const response = await api.get(
        `/manager/team-calendar?start_date=${startDate}&end_date=${endDate}`
      );
      setLeaves(response.data);
    } catch (error) {
      console.error('Error fetching calendar:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calendar helpers
  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const getMonthName = (date) => {
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  const changeMonth = (offset) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + offset, 1));
  };

  const isDateInLeave = (day) => {
    const checkDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    return leaves.filter(leave => {
      const start = new Date(leave.start_date);
      const end = new Date(leave.end_date);
      return checkDate >= start && checkDate <= end;
    });
  };

  const renderCalendar = () => {
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const days = [];
    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    // Week day headers
    const headers = weekDays.map(day => (
      <div key={day} className="calendar-header">
        {day}
      </div>
    ));

    // Empty cells for days before month starts
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const leavesOnDay = isDateInLeave(day);
      const isToday = 
        day === new Date().getDate() &&
        currentDate.getMonth() === new Date().getMonth() &&
        currentDate.getFullYear() === new Date().getFullYear();

      days.push(
        <div
          key={day}
          className={`calendar-day ${isToday ? 'today' : ''} ${leavesOnDay.length > 0 ? 'has-leave' : ''}`}
        >
          <div className="day-number">{day}</div>
          {leavesOnDay.length > 0 && (
            <div className="leave-indicators">
              {leavesOnDay.map((leave, idx) => (
                <div
                  key={idx}
                  className={`leave-dot leave-${leave.leave_type}`}
                  title={`${leave.employee_name} - ${leave.leave_type.replace('_', ' ')}`}
                ></div>
              ))}
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="calendar-grid">
        {headers}
        {days}
      </div>
    );
  };

  const getLeaveColor = (leaveType) => {
    const colors = {
      casual_leave: { bg: '#dbeafe', border: '#3b82f6', text: '#1e40af' },
      earned_leave: { bg: '#d1fae5', border: '#10b981', text: '#065f46' },
      menstrual_leave: { bg: '#fce7f3', border: '#ec4899', text: '#9f1239' }
    };
    return colors[leaveType] || { bg: '#f3f4f6', border: '#6b7280', text: '#374151' };
  };

  return (
    <div className="team-calendar-container">
      <div className="calendar-header-section">
        <h2 className="calendar-title">🗓️ Team Leave Calendar</h2>
        
        <div className="calendar-controls">
          <div className="view-toggle">
            <button
              className={`view-button ${viewMode === 'calendar' ? 'active' : ''}`}
              onClick={() => setViewMode('calendar')}
            >
              📅 Calendar
            </button>
            <button
              className={`view-button ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
            >
              📋 List
            </button>
          </div>

          <div className="month-navigation">
            <button className="nav-button" onClick={() => changeMonth(-1)}>
              ‹
            </button>
            <div className="month-display">{getMonthName(currentDate)}</div>
            <button className="nav-button" onClick={() => changeMonth(1)}>
              ›
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="loading-spinner">
          <div className="spinner"></div>
        </div>
      ) : (
        <>
          {viewMode === 'calendar' ? (
            renderCalendar()
          ) : (
            <div className="list-view">
              {leaves.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📭</div>
                  <p>No approved leaves in this period</p>
                </div>
              ) : (
                leaves.map((leave, index) => {
                  const colors = getLeaveColor(leave.leave_type);
                  return (
                    <div
                      key={index}
                      className="leave-card"
                      style={{
                        background: colors.bg,
                        borderLeftColor: colors.border
                      }}
                    >
                      <div className="leave-info">
                        <h3>{leave.employee_name}</h3>
                        <p>ID: {leave.employee_id}</p>
                      </div>
                      <div className="leave-details">
                        <div
                          className="leave-type-badge"
                          style={{
                            background: colors.border,
                            color: 'white'
                          }}
                        >
                          {leave.leave_type.replace('_', ' ')}
                        </div>
                        <div className="leave-dates">
                          {new Date(leave.start_date).toLocaleDateString()} - {new Date(leave.end_date).toLocaleDateString()}
                        </div>
                        <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.875rem', color: '#6b7280' }}>
                          {leave.days_count} {leave.days_count === 1 ? 'day' : 'days'}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          <div className="legend">
            <h3>🎨 Leave Types</h3>
            <div className="legend-items">
              <div className="legend-item">
                <div className="legend-color" style={{ background: '#3b82f6' }}></div>
                <span className="legend-label">Casual Leave</span>
              </div>
              <div className="legend-item">
                <div className="legend-color" style={{ background: '#10b981' }}></div>
                <span className="legend-label">Earned Leave</span>
              </div>
              <div className="legend-item">
                <div className="legend-color" style={{ background: '#ec4899' }}></div>
                <span className="legend-label">Menstrual Leave</span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}