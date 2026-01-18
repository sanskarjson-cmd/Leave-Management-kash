import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

export default function EmployeeStats() {
  const [stats, setStats] = useState(null);
  const [leaveStats, setLeaveStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAllStats();
  }, []);

  const fetchAllStats = async () => {
    try {
      const [dashboardResponse, employeesResponse] = await Promise.all([
        api.get('/hr/dashboard-stats'),
        api.get('/hr/employees')
      ]);
      
      setStats(dashboardResponse.data);
      
      // Calculate additional stats from employees data
      const employees = employeesResponse.data;
      const byRole = employees.reduce((acc, emp) => {
        acc[emp.role] = (acc[emp.role] || 0) + 1;
        return acc;
      }, {});
      
      const byGender = employees.reduce((acc, emp) => {
        acc[emp.gender] = (acc[emp.gender] || 0) + 1;
        return acc;
      }, {});

      setLeaveStats({ byRole, byGender, totalEmployees: employees.length });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading statistics...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm mb-6">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-800">Detailed Statistics</h1>
            <button
              onClick={() => navigate('/hr')}
              className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
            >
              ← Back to Dashboard
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4">
        {/* Main Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-blue-500 text-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-semibold mb-2">Total Employees</h3>
            <p className="text-4xl font-bold">{stats?.total_employees || 0}</p>
          </div>

          <div className="bg-green-500 text-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-semibold mb-2">Total Managers</h3>
            <p className="text-4xl font-bold">{stats?.total_managers || 0}</p>
          </div>

          <div className="bg-yellow-500 text-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-semibold mb-2">Pending Leaves</h3>
            <p className="text-4xl font-bold">{stats?.pending_leaves || 0}</p>
          </div>

          <div className="bg-red-500 text-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-semibold mb-2">On Leave Today</h3>
            <p className="text-4xl font-bold">{stats?.on_leave_today || 0}</p>
          </div>
        </div>

        {/* Employee Distribution */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-xl font-bold mb-4">Employees by Role</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded">
                <span className="font-medium">HR</span>
                <span className="text-2xl font-bold text-blue-600">
                  {leaveStats?.byRole?.hr || 0}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-green-50 rounded">
                <span className="font-medium">Managers</span>
                <span className="text-2xl font-bold text-green-600">
                  {leaveStats?.byRole?.manager || 0}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-purple-50 rounded">
                <span className="font-medium">Employees</span>
                <span className="text-2xl font-bold text-purple-600">
                  {leaveStats?.byRole?.employee || 0}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-xl font-bold mb-4">Employees by Gender</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded">
                <span className="font-medium">Male</span>
                <span className="text-2xl font-bold text-blue-600">
                  {leaveStats?.byGender?.male || 0}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-pink-50 rounded">
                <span className="font-medium">Female</span>
                <span className="text-2xl font-bold text-pink-600">
                  {leaveStats?.byGender?.female || 0}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <span className="font-medium">Other</span>
                <span className="text-2xl font-bold text-gray-600">
                  {leaveStats?.byGender?.other || 0}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Leave Summary */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-bold mb-4">Leave Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <p className="text-sm text-gray-600 mb-1">Pending Approvals</p>
              <p className="text-3xl font-bold text-yellow-600">{stats?.pending_leaves || 0}</p>
            </div>
            <div className="p-4 bg-red-50 rounded-lg border border-red-200">
              <p className="text-sm text-gray-600 mb-1">Currently on Leave</p>
              <p className="text-3xl font-bold text-red-600">{stats?.on_leave_today || 0}</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <p className="text-sm text-gray-600 mb-1">Active Employees</p>
              <p className="text-3xl font-bold text-green-600">
                {(stats?.total_employees || 0) - (stats?.on_leave_today || 0)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}