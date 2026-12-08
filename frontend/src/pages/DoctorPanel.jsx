import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const STATUS_COLOR_MAP = {
  booked: '#2563eb',
  'checked-in': '#0d9488',
  'in-consultation': '#ea580c',
  completed: '#16a34a',
  cancelled: '#6b7280',
};

const NEXT_STATUS_LABEL = {
  booked: 'Check In',
  'checked-in': 'Start Consultation',
  'in-consultation': 'Complete',
};

function formatDateDDMMYYYY(dateInput) {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return String(dateInput);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

export default function DoctorPanel() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('all'); // 'all' | 'mine'

  useEffect(() => {
    let isMounted = true;

    async function fetchAllAppointments() {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API_URL}/api/v1/appointments`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Failed to load appointments.');
        }

        if (isMounted) {
          setAppointments(data.appointments || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Unable to load appointments.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchAllAppointments();
    return () => {
      isMounted = false;
    };
  }, [token, logout, navigate]);

  const handleAdvanceStatus = async (id) => {
    setError('');
    try {
      const res = await fetch(`${API_URL}/api/v1/appointments/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Could not update status.');
      }

      const updated = data.appointment;
      setAppointments((prev) =>
        prev.map((a) => (a._id === updated._id ? updated : a))
      );
    } catch (err) {
      setError(err.message || 'Unable to update appointment status.');
    }
  };

  const displayedAppointments =
    viewMode === 'mine' && user?.name
      ? appointments.filter(
          (a) =>
            a.doctorId?.name?.toLowerCase() === user.name.trim().toLowerCase()
        )
      : appointments;

  return (
    <div className="page-container">
      <h1>Doctor Panel</h1>
      <p className="subtitle">
        View patient bookings and move appointments through visit stages.
      </p>

      <div className="filters-bar">
        <label>
          Show:
          <select
            value={viewMode}
            onChange={(e) => setViewMode(e.target.value)}
          >
            <option value="all">All Bookings</option>
            <option value="mine">My Bookings ({user?.name || 'Me'})</option>
          </select>
        </label>
      </div>

      {loading && <p className="empty-state">Loading appointments...</p>}
      {error && <div className="alert-error">{error}</div>}

      {!loading && displayedAppointments.length === 0 && (
        <p className="empty-state">No appointments found.</p>
      )}

      {!loading && displayedAppointments.length > 0 && (
        <div className="appointments-grid">
          {displayedAppointments.map((appt) => {
            const nextLabel = NEXT_STATUS_LABEL[appt.status];
            return (
              <div key={appt._id} className="appointment-card">
                <div className="card-header">
                  <span className="appointment-no">{appt.appointmentNo}</span>
                  <div className="card-tags">
                    {appt.visitType === 'video' && (
                      <span className="video-tag">VIDEO</span>
                    )}
                    <span
                      className="status-badge"
                      style={{
                        backgroundColor:
                          STATUS_COLOR_MAP[appt.status] || '#6b7280',
                      }}
                    >
                      {appt.status}
                    </span>
                  </div>
                </div>

                <div className="card-body">
                  <p>
                    <strong>Patient:</strong> {appt.patientId?.name || 'Patient'}{' '}
                    {appt.patientId?.phone ? `(${appt.patientId.phone})` : ''}
                  </p>
                  <p>
                    <strong>Doctor:</strong> {appt.doctorId?.name || 'Doctor'}
                  </p>
                  <p>
                    <strong>Date:</strong> {formatDateDDMMYYYY(appt.date)}
                  </p>
                  <p>
                    <strong>Time Slot:</strong> {appt.timeSlot}
                  </p>
                  <p>
                    <strong>Visit Type:</strong> {appt.visitType}
                  </p>
                  <p>
                    <strong>Fee:</strong> ₹{appt.fee}
                  </p>
                </div>

                {nextLabel && (
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn-primary"
                      style={{ width: '100%', padding: '0.5rem' }}
                      onClick={() => handleAdvanceStatus(appt._id)}
                    >
                      {nextLabel}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
