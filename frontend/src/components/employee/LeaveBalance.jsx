import React, { useState, useEffect } from 'react';
import api from '../../services/api';

export default function LeaveBalance() {
  const [balance, setBalance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    fetchBalance();
  }, []);

  const fetchBalance = async () => {
    try {
      const response = await api.get('/employee/leave-balance');
      setBalance(response.data);
      setError('');
    } catch (error) {
      console.error('Error fetching balance:', error);
      setError(error.response?.data?.detail || 'Failed to fetch leave balance');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center py-8">Loading leave balance...</div>;

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        {error}
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
          <h3 className="text-lg font-semibold mb-2">Casual Leave</h3>
          <p className="text-4xl font-bold">{balance?.casual_leave || 0}</p>
          <p className="text-sm mt-2 opacity-90">Available days</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white">
          <h3 className="text-lg font-semibold mb-2">Earned Leave</h3>
          <p className="text-4xl font-bold">{balance?.earned_leave || 0}</p>
          <p className="text-sm mt-2 opacity-90">Current quarter</p>
          {balance?.carried_forward_el > 0 && (
            <p className="text-sm mt-1">+ {balance.carried_forward_el} carried forward</p>
          )}
        </div>

        {user?.gender === 'female' && (
          <div className="bg-gradient-to-br from-pink-500 to-pink-600 rounded-lg shadow-lg p-6 text-white">
            <h3 className="text-lg font-semibold mb-2">Menstrual Leave</h3>
            <p className="text-4xl font-bold">{balance?.menstrual_leave || 0}</p>
            <p className="text-sm mt-2 opacity-90">Available this quarter</p>
          </div>
        )}
      </div>

      <div className="bg-gray-100 rounded-lg p-6">
        <h4 className="font-semibold text-gray-700 mb-2">Current Period</h4>
        <p className="text-gray-600">Quarter: {balance?.quarter} {balance?.year}</p>
        <p className="text-sm text-gray-500 mt-2">
          Note: Casual leave resets quarterly. Earned leave carries forward.
        </p>
      </div>
    </div>
  );
}