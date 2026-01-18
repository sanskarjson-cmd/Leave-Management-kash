// src/components/manager/TeamMembers.jsx
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import './TeamMembers.css';

export default function TeamMembers() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeamMembers();
  }, []);

  const fetchTeamMembers = async () => {
    try {
      const response = await api.get('/manager/team-members');
      setMembers(response.data);
    } catch (error) {
      console.error('Error fetching team members:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner-large"></div>
        <p>Loading team members...</p>
      </div>
    );
  }

  return (
    <div className="team-members-container">
      <div className="team-header">
        <h2 className="team-title">
          <span>👥</span> My Team
        </h2>
        <div className="team-count">
          {members.length} Member{members.length !== 1 ? 's' : ''}
        </div>
      </div>

      {members.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">👥</div>
          <h3>No team members yet</h3>
          <p>Team members will appear here once assigned</p>
        </div>
      ) : (
        <div className="team-grid">
          {members.map((member) => (
            <div key={member.id} className="member-card">
              <div className="member-header">
                <div className="member-avatar-large">
                  {member.full_name.charAt(0).toUpperCase()}
                </div>
                <div className="member-info">
                  <h3 className="member-name">{member.full_name}</h3>
                  <p className="member-id">ID: {member.employee_id}</p>
                </div>
              </div>

              <div className="member-details">
                <div className="detail-row">
                  <div className="detail-icon">📧</div>
                  <div className="detail-content">
                    <div className="detail-label">Email</div>
                    <div className="detail-value">{member.email}</div>
                  </div>
                </div>

                <div className="detail-row">
                  <div className="detail-icon">💼</div>
                  <div className="detail-content">
                    <div className="detail-label">Role</div>
                    <div className="detail-value">
                      <span className={`role-badge ${member.role}`}>
                        {member.role}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}