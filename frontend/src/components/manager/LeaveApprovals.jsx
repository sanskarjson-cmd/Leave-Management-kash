import React, { useState, useEffect } from 'react';
import api from '../../services/api';

export default function LeaveApprovals() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [comments, setComments] = useState('');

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
    try {
      await api.put(`/manager/approve-leave/${id}`, { comments });
      alert('Leave approved successfully!');
      setSelectedRequest(null);
      setComments('');
      fetchRequests();
    } catch (error) {
      alert('Failed to approve leave');
    }
  };

  const handleReject = async (id) => {
    try {
      await api.put(`/manager/reject-leave/${id}`, { comments });
      alert('Leave rejected successfully!');
      setSelectedRequest(null);
      setComments('');
      fetchRequests();
    } catch (error) {
      alert('Failed to reject leave');
    }
  };

  if (loading) return <div className="text-center py-8">Loading...</div>;

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold mb-6">Pending Leave Approvals</h2>

      {requests.length === 0 ? (
        <p className="text-gray-500 text-center py-8">No pending leave requests</p>
      ) : (
        <div className="space-y-4">
          {requests.map((req) => (
            <div
              key={req.id}
              className="border rounded-lg p-4 hover:shadow-md transition"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-lg">{req.employee_name}</h3>
                  <p className="text-sm text-gray-600">
                    Employee ID: {req.employee_id}
                  </p>
                  <p className="text-sm text-gray-600 mt-2">
                    <span className="font-medium">Leave Type:</span>{' '}
                    {req.leave_type.replace('_', ' ').toUpperCase()}
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Duration:</span>{' '}
                    {new Date(req.start_date).toLocaleDateString()} -{' '}
                    {new Date(req.end_date).toLocaleDateString()} ({req.days_count}{' '}
                    days)
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Reason:</span> {req.reason}
                  </p>
                  <p className="text-xs text-gray-500 mt-2">
                    Applied on: {new Date(req.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectedRequest(req.id)}
                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => {
                      setSelectedRequest(req.id);
                      setComments('');
                    }}
                    className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                  >
                    Reject
                  </button>
                </div>
              </div>

              {selectedRequest === req.id && (
                <div className="mt-4 p-4 bg-gray-50 rounded">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Comments (Optional)
                  </label>
                  <textarea
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows="3"
                  ></textarea>
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => handleApprove(req.id)}
                      className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                    >
                      Confirm Approve
                    </button>
                    <button
                      onClick={() => handleReject(req.id)}
                      className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                    >
                      Confirm Reject
                    </button>
                    <button
                      onClick={() => {
                        setSelectedRequest(null);
                        setComments('');
                      }}
                      className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}