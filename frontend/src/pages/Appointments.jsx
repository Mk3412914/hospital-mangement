import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Appointments() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .get('/appointments')
      .then((res) => setAppointments(res.data.appointments))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load appointments'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleCancel = async (id) => {
    if (!confirm('Cancel this appointment?')) return;
    try {
      await api.delete(`/appointments/${id}`);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel appointment');
    }
  };

  if (loading) return <p className="page">Loading appointments...</p>;

  return (
    <div className="page">
      <h2>My Appointments</h2>
      {error && <p className="error">{error}</p>}
      {appointments.length === 0 && <p>No appointments yet.</p>}

      <table className="table">
        <thead>
          <tr>
            <th>{user.role === 'doctor' ? 'Patient' : 'Doctor'}</th>
            <th>Date</th>
            <th>Time</th>
            <th>Reason</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {appointments.map((appt) => (
            <tr key={appt._id}>
              <td>{user.role === 'doctor' ? appt.patient?.name : `Dr. ${appt.doctor?.name}`}</td>
              <td>{appt.date}</td>
              <td>{appt.time}</td>
              <td>{appt.reason || '-'}</td>
              <td>
                <span className={`badge ${appt.status}`}>{appt.status}</span>
              </td>
              <td>
                {appt.status === 'booked' && (
                  <button className="btn btn-outline btn-small" onClick={() => handleCancel(appt._id)}>
                    Cancel
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
