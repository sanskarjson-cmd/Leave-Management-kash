// src/components/manager/TeamCalendar.jsx
import React, { useState, useEffect } from 'react';
import api from '../../services/api';

export default function TeamCalendar() {
  const [leaves, setLeaves] = useState([]);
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
    try {
      const response = await api.get(
        `/manager/team-calendar?start_date=${startDate}&end_date=${endDate}`
      );
      setLeaves(response.data);
    } catch (error) {
      console.error('Error fetching calendar:', error);
    }
  };

  const getLeaveColor = (leaveType) => {
    const colors = {
      casual_leave: 'bg-blue-100 border-blue-400 text-blue-800',
      earned_leave: 'bg-green-100 border-green-400 text-green-800',
      menstrual_leave: 'bg-pink-100 border-pink-400 text-pink-800',
    };
    return colors[leaveType] || 'bg-gray-100 border-gray-400 text-gray-800';
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold mb-6">Team Leave Calendar</h2>

      <div className="mb-6 flex gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Start Date
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            End Date
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {leaves.length === 0 ? (
        <p className="text-gray-500 text-center py-8">
          No approved leaves in this period
        </p>
      ) : (
        <div className="space-y-3">
          {leaves.map((leave, index) => (
            <div
              key={index}
              className={`border-l-4 p-4 rounded-lg ${getLeaveColor(
                leave.leave_type
              )}`}
            >
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-semibold text-lg">{leave.employee_name}</h3>
                  <p className="text-sm">ID: {leave.employee_id}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium">
                    {leave.leave_type.replace('_', ' ').toUpperCase()}
                  </p>
                  <p className="text-sm">
                    {new Date(leave.start_date).toLocaleDateString()} -{' '}
                    {new Date(leave.end_date).toLocaleDateString()}
                  </p>
                  <p className="text-sm">{leave.days_count} days</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h3 className="font-semibold mb-2">Legend</h3>
        <div className="flex gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-400 rounded"></div>
            <span className="text-sm">Casual Leave</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-400 rounded"></div>
            <span className="text-sm">Earned Leave</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-pink-400 rounded"></div>
            <span className="text-sm">Menstrual Leave</span>
          </div>
        </div>
      </div>
    </div>
  );
}
