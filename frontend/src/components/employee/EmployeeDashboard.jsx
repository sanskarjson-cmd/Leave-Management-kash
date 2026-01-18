// src/components/employee/EmployeeDashboard.jsx (Updated)
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LeaveBalance from './LeaveBalance';
import ApplyLeave from './ApplyLeave';
import LeaveHistory from './LeaveHistory';

export default function EmployeeDashboard() {
  const [activeTab, setActiveTab] = useState('balance');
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
            <h1 className="text-2xl font-bold text-gray-800">Employee Portal</h1>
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
              onClick={() => setActiveTab('balance')}
              className={`px-6 py-3 font-medium ${
                activeTab === 'balance'
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-500'
              }`}
            >
              Leave Balance
            </button>
            <button
              onClick={() => setActiveTab('apply')}
              className={`px-6 py-3 font-medium ${
                activeTab === 'apply'
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-500'
              }`}
            >
              Apply Leave
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-6 py-3 font-medium ${
                activeTab === 'history'
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-500'
              }`}
            >
              Leave History
            </button>
          </div>
        </div>

        {activeTab === 'balance' && <LeaveBalance />}
        {activeTab === 'apply' && <ApplyLeave />}
        {activeTab === 'history' && <LeaveHistory />}
      </div>
    </div>
  );
}