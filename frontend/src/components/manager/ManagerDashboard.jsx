// src/components/manager/ManagerDashboard.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LeaveApprovals from './LeaveApprovals';
import TeamCalendar from './TeamCalendar';
import TeamMembers from './TeamMembers';

export default function ManagerDashboard() {
  const [activeTab, setActiveTab] = useState('approvals');
  const user = JSON.parse(localStorage.getItem('user'));
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-800">Manager Portal</h1>
            <div>
              <span className="text-gray-600">Welcome, {user?.full_name}</span>
              <button
                onClick={handleLogout}
                className="ml-4 bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-md mb-6">
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('approvals')}
              className={`px-6 py-3 font-medium ${
                activeTab === 'approvals'
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-500'
              }`}
            >
              Pending Approvals
            </button>
            <button
              onClick={() => setActiveTab('calendar')}
              className={`px-6 py-3 font-medium ${
                activeTab === 'calendar'
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-500'
              }`}
            >
              Team Calendar
            </button>
            <button
              onClick={() => setActiveTab('team')}
              className={`px-6 py-3 font-medium ${
                activeTab === 'team'
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-500'
              }`}
            >
              Team Members
            </button>
          </div>
        </div>

        {activeTab === 'approvals' && <LeaveApprovals />}
        {activeTab === 'calendar' && <TeamCalendar />}
        {activeTab === 'team' && <TeamMembers />}
      </div>
    </div>
  );
}