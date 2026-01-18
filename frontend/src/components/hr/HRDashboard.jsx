import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

export default function HRDashboard() {
  const [stats, setStats] = useState(null);
  const [pendingLeaves, setPendingLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showLeaves, setShowLeaves] = useState(false);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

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
    
    try {
      await api.put(`/hr/approve-leave/${leaveId}`, { comments: 'Approved by HR' });
      alert('Leave approved successfully!');
      fetchPendingLeaves();
      fetchStats();
    } catch (error) {
      alert('Failed to approve leave: ' + (error.response?.data?.detail || 'Unknown error'));
    }
  };

  const handleReject = async (leaveId) => {
    const reason = prompt('Please provide a reason for rejection:');
    if (!reason) return;
    
    try {
      await api.put(`/hr/reject-leave/${leaveId}`, { comments: reason });
      alert('Leave rejected successfully!');
      fetchPendingLeaves();
      fetchStats();
    } catch (error) {
      alert('Failed to reject leave: ' + (error.response?.data?.detail || 'Unknown error'));
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-800">HR Portal</h1>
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
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">Dashboard Overview</h2>
          
          {loading ? (
            <div className="text-center py-8">Loading statistics...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-lg shadow-lg">
                <h3 className="text-lg font-semibold mb-2">Total Employees</h3>
                <p className="text-4xl font-bold">{stats?.total_employees || 0}</p>
              </div>

              <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-lg shadow-lg">
                <h3 className="text-lg font-semibold mb-2">Total Managers</h3>
                <p className="text-4xl font-bold">{stats?.total_managers || 0}</p>
              </div>

              <div 
                className="bg-gradient-to-br from-yellow-500 to-yellow-600 text-white p-6 rounded-lg shadow-lg cursor-pointer hover:shadow-xl transition"
                onClick={fetchPendingLeaves}
              >
                <h3 className="text-lg font-semibold mb-2">Pending Leaves</h3>
                <p className="text-4xl font-bold">{stats?.pending_leaves || 0}</p>
                <p className="text-sm mt-2">Click to view</p>
              </div>

              <div className="bg-gradient-to-br from-red-500 to-red-600 text-white p-6 rounded-lg shadow-lg">
                <h3 className="text-lg font-semibold mb-2">On Leave Today</h3>
                <p className="text-4xl font-bold">{stats?.on_leave_today || 0}</p>
              </div>
            </div>
          )}
        </div>

        {/* Pending Leaves Section */}
        {showLeaves && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Pending Leave Approvals</h3>
              <button
                onClick={() => setShowLeaves(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕ Close
              </button>
            </div>

            {pendingLeaves.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No pending leave requests</p>
            ) : (
              <div className="space-y-4">
                {pendingLeaves.map((leave) => (
                  <div key={leave.id} className="border rounded-lg p-4 hover:shadow-md transition">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="font-semibold text-lg">{leave.employee_name}</h4>
                        <p className="text-sm text-gray-600">ID: {leave.employee_id}</p>
                        <div className="mt-2 space-y-1">
                          <p className="text-sm">
                            <span className="font-medium">Type:</span>{' '}
                            <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                              {leave.leave_type.replace('_', ' ').toUpperCase()}
                            </span>
                          </p>
                          <p className="text-sm">
                            <span className="font-medium">Duration:</span>{' '}
                            {new Date(leave.start_date).toLocaleDateString()} to{' '}
                            {new Date(leave.end_date).toLocaleDateString()} ({leave.days_count} days)
                          </p>
                          <p className="text-sm">
                            <span className="font-medium">Reason:</span> {leave.reason}
                          </p>
                          <p className="text-xs text-gray-500">
                            Applied on: {new Date(leave.created_at).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <button
                          onClick={() => handleApprove(leave.id)}
                          className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleReject(leave.id)}
                          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-bold mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => navigate('/hr/employees')}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
            >
              View All Employees
            </button>
            <button
              onClick={() => navigate('/hr/add-employee')}
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition"
            >
              Add New Employee
            </button>
            <button
              onClick={() => navigate('/hr/stats')}
              className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition"
            >
              View Detailed Statistics
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}