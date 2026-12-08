import { useState } from 'react';
import AppointmentCard from '../components/AppointmentCard';

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);

  const handleCancel = (appointmentNo) => {
    setAppointments((prev) =>
      prev.map((a) =>
        a.appointmentNo === appointmentNo ? { ...a, status: 'cancelled' } : a
      )
    );
  };

  return (
    <div className="page-container">
      <h1>My Appointments</h1>
      {appointments.length === 0 ? (
        <p className="empty-state">
          No appointments loaded yet. API integration will be wired in Part 2.
        </p>
      ) : (
        <div className="appointments-grid">
          {appointments.map((appt) => (
            <AppointmentCard
              key={appt._id || appt.appointmentNo}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorId?.name || appt.doctorName || 'Doctor'}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
