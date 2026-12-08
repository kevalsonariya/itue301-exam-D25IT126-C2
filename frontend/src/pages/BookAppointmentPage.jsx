import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const ALLOWED_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(ALLOWED_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedNo, setBookedNo] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function fetchDoctors() {
      setLoadingDoctors(true);
      try {
        const res = await fetch(`${API_URL}/api/v1/doctors`);
        if (!res.ok) {
          throw new Error('Failed to load doctors.');
        }
        const data = await res.json();
        if (isMounted) {
          setDoctors(Array.isArray(data) ? data : data.doctors || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Unable to load doctors.');
        }
      } finally {
        if (isMounted) {
          setLoadingDoctors(false);
        }
      }
    }

    fetchDoctors();
    return () => {
      isMounted = false;
    };
  }, []);

  // Derived during render (not stored in separate state)
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedNo('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/api/v1/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ doctorId, date, timeSlot, visitType }),
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Booking failed.');
      }

      const appt = data.appointment || data;
      setBookedNo(appt.appointmentNo);
    } catch (err) {
      setError(err.message || 'Unable to book appointment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="form-card">
        <h1>Book Appointment</h1>

        {error && <div className="alert-error">{error}</div>}
        {bookedNo && (
          <div className="alert-success">
            Appointment booked! Confirmation No: <strong>{bookedNo}</strong>
          </div>
        )}

        {loadingDoctors ? (
          <p className="empty-state">Loading doctors...</p>
        ) : (
          <form onSubmit={handleSubmit} className="form-stack">
            <label>
              Doctor
              <select
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                required
              >
                <option value="">-- Select a Doctor --</option>
                {doctors.map((doc) => (
                  <option
                    key={doc._id}
                    value={doc._id}
                    disabled={!doc.isAvailable}
                  >
                    {doc.name} ({doc.specialization}) — ₹{doc.consultationFee}
                    {!doc.isAvailable ? ' [Unavailable]' : ''}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Date
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </label>

            <label>
              Time Slot
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                required
              >
                {ALLOWED_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Visit Type
              <select
                value={visitType}
                onChange={(e) => setVisitType(e.target.value)}
              >
                <option value="in-person">In-Person</option>
                <option value="video">Video (20% off)</option>
              </select>
            </label>

            <div className="fee-banner">
              Payable fee: ₹{selectedDoctor ? payableFee : '___'}
            </div>

            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Booking...' : 'Book Appointment'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
