// src/components/manager/TeamMembers.jsx
import React, { useState, useEffect } from 'react';
import api from '../../services/api';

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

  if (loading) return <div className="text-center py-8">Loading...</div>;

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold mb-6">My Team Members</h2>

      {members.length === 0 ? (
        <p className="text-gray-500 text-center py-8">
          No team members assigned yet
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {members.map((member) => (
            <div
              key={member.id}
              className="border rounded-lg p-4 hover:shadow-md transition"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                  {member.full_name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-semibold">{member.full_name}</h3>
                  <p className="text-sm text-gray-600">{member.employee_id}</p>
                </div>
              </div>
              <div className="mt-3">
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Email:</span> {member.email}
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Role:</span>{' '}
                  <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
                    {member.role}
                  </span>
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}