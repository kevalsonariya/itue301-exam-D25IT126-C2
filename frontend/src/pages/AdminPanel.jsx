import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function AdminPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [name, setName] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [consultationFee, setConsultationFee] = useState('500');
  const [isAvailable, setIsAvailable] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function fetchDoctors() {
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/api/v1/doctors`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed to load doctors.');
        if (isMounted) setDoctors(data.doctors || []);
      } catch (err) {
        if (isMounted) setError(err.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchDoctors();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    try {
      const res = await fetch(`${API_URL}/api/v1/doctors`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          specialization,
          consultationFee: Number(consultationFee),
          isAvailable,
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to add doctor.');

      setDoctors((prev) => [...prev, data.doctor]);
      setSuccessMsg(`Added ${data.doctor.name}.`);
      setName('');
      setSpecialization('');
      setConsultationFee('500');
      setIsAvailable(true);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRemoveDoctor = async (id) => {
    setError('');
    setSuccessMsg('');

    try {
      const res = await fetch(`${API_URL}/api/v1/doctors/${id}`, {
        method: 'DELETE',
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
      if (!res.ok) throw new Error(data.message || 'Failed to remove doctor.');

      setDoctors((prev) => prev.filter((d) => d._id !== id));
      setSuccessMsg('Doctor removed.');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page-container">
      <h1>Admin Panel — Manage Doctors</h1>

      {error && <div className="alert-error">{error}</div>}
      {successMsg && <div className="alert-success">{successMsg}</div>}

      <div className="form-card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ marginBottom: '1rem', fontSize: '1.2rem' }}>Add Doctor</h2>
        <form onSubmit={handleAddDoctor} className="form-stack">
          <label>
            Doctor Name
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Dr. Kavita Joshi"
              required
            />
          </label>

          <label>
            Specialization
            <input
              type="text"
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
              placeholder="Pediatrics"
              required
            />
          </label>

          <label>
            Consultation Fee (₹100 – ₹5000)
            <input
              type="number"
              min="100"
              max="5000"
              value={consultationFee}
              onChange={(e) => setConsultationFee(e.target.value)}
              required
            />
          </label>

          <label style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem' }}>
            <input
              type="checkbox"
              checked={isAvailable}
              onChange={(e) => setIsAvailable(e.target.checked)}
            />
            Available for booking
          </label>

          <button type="submit" className="btn-primary">
            Add Doctor
          </button>
        </form>
      </div>

      <h2 style={{ marginBottom: '0.75rem', fontSize: '1.25rem' }}>
        Existing Doctors ({doctors.length})
      </h2>
      {loading ? (
        <p className="empty-state">Loading doctors...</p>
      ) : (
        <div className="appointments-grid">
          {doctors.map((doc) => (
            <div key={doc._id} className="appointment-card">
              <div className="card-header">
                <span className="appointment-no">{doc.name}</span>
                <span
                  className="status-badge"
                  style={{
                    backgroundColor: doc.isAvailable ? '#16a34a' : '#6b7280',
                  }}
                >
                  {doc.isAvailable ? 'Available' : 'Unavailable'}
                </span>
              </div>
              <div className="card-body">
                <p>
                  <strong>Specialization:</strong> {doc.specialization}
                </p>
                <p>
                  <strong>Fee:</strong> ₹{doc.consultationFee}
                </p>
              </div>
              <div className="card-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => handleRemoveDoctor(doc._id)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
