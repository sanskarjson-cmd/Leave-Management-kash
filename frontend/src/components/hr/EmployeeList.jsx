import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import './HRComponents.css';

export default function EmployeeList() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await api.get('/hr/employees');
      setEmployees(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeactivate = async (id) => {
    if (window.confirm('Deactivate this employee?')) {
      try {
        await api.delete(`/hr/employees/${id}`);
        fetchEmployees();
      } catch {
        alert('Failed to deactivate employee');
      }
    }
  };

  if (loading) {
    return <div className="stats-wrapper">Loading...</div>;
  }

  return (
    <div className="employee-list-wrapper">
      <div className="employee-list-container">

        <div className="list-header">
          <div className="list-title-section">
            <div className="list-icon">👥</div>
            <div>
              <h1 className="list-title">Employees</h1>
              <p className="list-count">{employees.length} total</p>
            </div>
          </div>

          <div className="list-actions">
            <button
              className="btn-back"
              onClick={() => navigate('/hr')}
            >
              Back
            </button>

            <button
              className="btn-add-employee"
              onClick={() => navigate('/hr/add-employee')}
            >
              + Add Employee
            </button>
          </div>
        </div>

        <div className="employees-table-wrapper">
          <table className="employees-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Employee</th>
                <th>Email</th>
                <th>Role</th>
                <th>Manager</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {employees.map(emp => (
                <tr key={emp.id}>
                  <td>{emp.employee_id}</td>

                  <td>
                    <div className="employee-cell">
                      <div className="employee-avatar-small">
                        {emp.full_name?.charAt(0)}
                      </div>
                      <div className="employee-info-cell">
                        <span className="employee-name-cell">
                          {emp.full_name}
                        </span>
                        <span className="employee-id-cell">
                          #{emp.id}
                        </span>
                      </div>
                    </div>
                  </td>

                  <td>{emp.email}</td>
                  <td>{emp.role}</td>
                  <td>{emp.manager_name || 'N/A'}</td>

                  <td>
                    <button
                      className="btn-deactivate"
                      onClick={() => handleDeactivate(emp.id)}
                    >
                      Deactivate
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}
