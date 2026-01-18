import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import './HRComponents.css';

export default function AddEmployee() {
  const [formData, setFormData] = useState({
    employee_id: '',
    email: '',
    full_name: '',
    gender: 'male',
    role: 'employee',
    manager_id: '',
    password: 'Welcome@123'
  });

  const [managers, setManagers] = useState([]);
  const [message, setMessage] = useState({ type: '', text: '' });
  const navigate = useNavigate();

  useEffect(() => {
    fetchManagers();
  }, []);

  const fetchManagers = async () => {
    try {
      const response = await api.get('/hr/employees');
      const managerList = response.data.filter(
        emp => emp.role === 'manager' || emp.role === 'hr'
      );
      setManagers(managerList);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    try {
      const payload = {
        ...formData,
        manager_id: formData.manager_id
          ? parseInt(formData.manager_id)
          : null
      };

      await api.post('/hr/employees', payload);

      setMessage({ type: 'success', text: 'Employee added successfully!' });
      setTimeout(() => navigate('/hr/employees'), 2000);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.detail || 'Failed to add employee'
      });
    }
  };

  return (
    <div className="add-employee-wrapper">
      <div className="add-employee-container">
        <div className="add-employee-header">
          <div className="add-employee-icon">👤</div>
          <h1 className="add-employee-title">Add Employee</h1>
          <p className="add-employee-subtitle">
            Create a new employee profile
          </p>
        </div>

        {message.text && (
          <div
            className={`form-message ${
              message.type === 'success' ? 'success' : 'error'
            }`}
          >
            {message.text}
          </div>
        )}

        <form className="employee-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-field">
              <label className="field-label">Employee ID</label>
              <input
                type="text"
                className="field-input"
                value={formData.employee_id}
                onChange={(e) =>
                  setFormData({ ...formData, employee_id: e.target.value })
                }
                required
              />
            </div>

            <div className="form-field">
              <label className="field-label">Full Name</label>
              <input
                type="text"
                className="field-input"
                value={formData.full_name}
                onChange={(e) =>
                  setFormData({ ...formData, full_name: e.target.value })
                }
                required
              />
            </div>
          </div>

          <div className="form-field full-width">
            <label className="field-label">Email</label>
            <input
              type="email"
              className="field-input"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              required
            />
          </div>

          <div className="form-row">
            <div className="form-field">
              <label className="field-label">Gender</label>
              <select
                className="field-select"
                value={formData.gender}
                onChange={(e) =>
                  setFormData({ ...formData, gender: e.target.value })
                }
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-field">
              <label className="field-label">Role</label>
              <select
                className="field-select"
                value={formData.role}
                onChange={(e) =>
                  setFormData({ ...formData, role: e.target.value })
                }
              >
                <option value="employee">Employee</option>
                <option value="manager">Manager</option>
                <option value="hr">HR</option>
              </select>
            </div>
          </div>

          <div className="form-field full-width">
            <label className="field-label">Assign Manager</label>
            <select
              className="field-select"
              value={formData.manager_id}
              onChange={(e) =>
                setFormData({ ...formData, manager_id: e.target.value })
              }
            >
              <option value="">No Manager</option>
              {managers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.full_name} ({m.role})
                </option>
              ))}
            </select>
          </div>

          <div className="form-field full-width">
            <label className="field-label">Default Password</label>
            <input
              type="text"
              className="field-input"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
            />
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary-large">
              Add Employee
            </button>
            <button
              type="button"
              className="btn-secondary-large"
              onClick={() => navigate('/hr')}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
