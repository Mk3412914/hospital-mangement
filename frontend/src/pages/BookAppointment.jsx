import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axios';

export default function BookAppointment() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({
    doctorId: searchParams.get('doctorId') || '',
    date: '',
    time: '',
    reason: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/users/doctors').then((res) => setDoctors(res.data.doctors));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setBusy(true);
    try {
      await api.post('/appointments', form);
      setSuccess('Appointment booked successfully!');
      setTimeout(() => navigate('/appointments'), 1000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to book appointment');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <form className="card form-narrow" onSubmit={handleSubmit}>
        <h2>Book an Appointment</h2>
        {error && <p className="error">{error}</p>}
        {success && <p className="success">{success}</p>}

        <label>Doctor</label>
        <select name="doctorId" value={form.doctorId} onChange={handleChange} required>
          <option value="">Select a doctor</option>
          {doctors.map((doc) => (
            <option key={doc._id} value={doc._id}>
              Dr. {doc.name} — {doc.specialization || 'General Physician'}
            </option>
          ))}
        </select>

        <label>Date</label>
        <input type="date" name="date" value={form.date} onChange={handleChange} required />

        <label>Time</label>
        <input type="time" name="time" value={form.time} onChange={handleChange} required />

        <label>Reason (optional)</label>
        <textarea name="reason" value={form.reason} onChange={handleChange} rows={3} />

        <button className="btn" type="submit" disabled={busy}>
          {busy ? 'Booking...' : 'Book Appointment'}
        </button>
      </form>
    </div>
  );
}
