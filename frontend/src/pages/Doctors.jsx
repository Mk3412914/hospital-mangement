import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Doctors() {
  const { user } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/users/doctors')
      .then((res) => setDoctors(res.data.doctors))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load doctors'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="page">Loading doctors...</p>;

  return (
    <div className="page">
      <h2>Available Doctors</h2>
      {error && <p className="error">{error}</p>}
      <div className="grid">
        {doctors.length === 0 && <p>No doctors registered yet.</p>}
        {doctors.map((doc) => (
          <div className="card" key={doc._id}>
            <h3>Dr. {doc.name}</h3>
            <p>{doc.specialization || 'General Physician'}</p>
            <p className="muted">{doc.email}</p>
            {user?.role === 'patient' && (
              <Link className="btn" to={`/book?doctorId=${doc._id}`}>Book Appointment</Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
