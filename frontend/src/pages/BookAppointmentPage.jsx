import { useState } from 'react';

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

// Placeholder doctors for Part 1 UI; replaced by GET /api/v1/doctors in Part 2
const INITIAL_DOCTORS = [
  { _id: '1', name: 'Dr. Aarav Mehta', specialization: 'Cardiology', consultationFee: 500, isAvailable: true },
  { _id: '2', name: 'Dr. Priya Nair', specialization: 'Dermatology', consultationFee: 400, isAvailable: true },
  { _id: '3', name: 'Dr. Rohan Shah', specialization: 'Orthopedics', consultationFee: 600, isAvailable: false },
];

export default function BookAppointmentPage() {
  const [doctors] = useState(INITIAL_DOCTORS);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(ALLOWED_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');
  const [message, setMessage] = useState('');

  // Derived during render (not stored in separate state)
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedDoctor || !date) {
      setMessage('Please select a doctor and date.');
      return;
    }
    setMessage(
      `Ready to book with ${selectedDoctor.name} on ${date} at ${timeSlot} (${visitType}) for ₹${payableFee}. (API wired in Part 2)`
    );
  };

  return (
    <div className="page-container">
      <div className="form-card">
        <h1>Book Appointment</h1>

        {message && <div className="alert-info">{message}</div>}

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

          <button type="submit" className="btn-primary">
            Book Appointment
          </button>
        </form>
      </div>
    </div>
  );
}
