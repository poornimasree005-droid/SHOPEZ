import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { TrendingUp, User, Mail, Lock, Shield, ArrowRight } from 'lucide-react';

const Register = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('USER');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !email || !password) {
      setError('Please fill in all fields');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }
    setError('');
    setLoading(true);

    const res = await register(username, email, password, role);
    setLoading(false);

    if (res && res.success) {
      navigate('/dashboard');
    } else {
      setError(res?.message || 'Registration failed. Try a different username/email.');
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card glass-panel">
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.logoIcon}>
            <TrendingUp size={32} />
          </div>
          <h1 style={styles.title}>Create Account</h1>
          <p style={styles.subtitle}>Start simulating your trades today</p>
        </div>

        {error && (
          <div className="alert-box alert-error">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div className="form-group">
            <label className="form-label" htmlFor="username-input">Username</label>
            <div style={styles.inputContainer}>
              <User size={18} style={styles.inputIcon} />
              <input
                id="username-input"
                type="text"
                className="form-input"
                placeholder="johndoe"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={styles.inputPadding}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email-input">Email Address</label>
            <div style={styles.inputContainer}>
              <Mail size={18} style={styles.inputIcon} />
              <input
                id="email-input"
                type="email"
                className="form-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={styles.inputPadding}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password-input">Password (6+ characters)</label>
            <div style={styles.inputContainer}>
              <Lock size={18} style={styles.inputIcon} />
              <input
                id="password-input"
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={styles.inputPadding}
                required
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '1.75rem' }}>
            <label className="form-label" htmlFor="role-select">Account Type</label>
            <div style={styles.inputContainer}>
              <Shield size={18} style={styles.inputIcon} />
              <select
                id="role-select"
                className="form-input"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                style={styles.selectPadding}
              >
                <option value="USER">Trader (Virtual Portfolio)</option>
                <option value="ADMIN">System Administrator</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.85rem' }}
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Register Now'}
            <ArrowRight size={18} />
          </button>
        </form>

        <p style={styles.footerText}>
          Already have an account?{' '}
          <Link to="/login" style={styles.footerLink}>
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

const styles = {
  header: {
    marginBottom: '1.75rem',
  },
  logoIcon: {
    width: '60px',
    height: '60px',
    borderRadius: '16px',
    background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
    color: '#ffffff',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '1rem',
    boxShadow: '0 8px 20px rgba(99, 102, 241, 0.25)',
  },
  title: {
    fontSize: '1.8rem',
    fontWeight: '700',
    color: '#f8fafc',
    letterSpacing: '-0.02em',
  },
  subtitle: {
    fontSize: '0.9rem',
    color: '#94a3b8',
    marginTop: '0.25rem',
  },
  form: {
    marginBottom: '1.5rem',
  },
  inputContainer: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  inputIcon: {
    position: 'absolute',
    left: '12px',
    color: '#64748b',
  },
  inputPadding: {
    paddingLeft: '2.5rem',
  },
  selectPadding: {
    paddingLeft: '2.5rem',
    appearance: 'none',
    backgroundPosition: 'calc(100% - 12px) 50%',
    backgroundImage: 'url("data:image/svg+xml,%3csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 20 20\'%3e%3cpath stroke=\'%2364748b\' stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'1.5\' d=\'M6 8l4 4 4-4\'/%3e%3c/svg%3e")',
    backgroundSize: '1.25em 1.25em',
    backgroundRepeat: 'no-repeat',
  },
  footerText: {
    fontSize: '0.9rem',
    color: '#94a3b8',
  },
  footerLink: {
    color: '#6366f1',
    textDecoration: 'none',
    fontWeight: '600',
    transition: 'color 0.2s',
  }
};

export default Register;
