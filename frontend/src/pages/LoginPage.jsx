import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('Email and password are required.');
      return;
    }
    // Temporary client-side preview until Part 2 connects POST /api/v1/auth/login
    const demoRole = email.toLowerCase().includes('doctor') ? 'doctor' : 'patient';
    login({
      user: { name: email.split('@')[0], email },
      token: 'demo-token',
      role: demoRole,
    });
    navigate(demoRole === 'doctor' ? '/doctor' : '/my-appointments');
  };

  return (
    <div className="page-container">
      <div className="form-card">
        <h1>MediSlot Login</h1>
        <p className="subtitle">Sign in to book and manage clinic appointments.</p>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form-stack">
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="patient@example.com"
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </label>

          <button type="submit" className="btn-primary">
            Sign In
          </button>
        </form>
      </div>
    </div>
  );
}
