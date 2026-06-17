import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { TrendingUp, Mail, Lock, ArrowRight } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }
    setError('');
    setLoading(true);
    
    const res = await login(email, password);
    setLoading(false);
    
    if (res && res.success) {
      navigate('/dashboard');
    } else {
      setError(res?.message || 'Login failed. Please verify credentials.');
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card glass-panel">
        {/* Brand Header */}
        <div style={styles.brandHeader}>
          <div style={styles.logoIcon}>
            <TrendingUp size={32} />
          </div>
          <h1 style={styles.brandTitle}>ShopEZ Stock</h1>
          <p style={styles.brandSubtitle}>Next-Gen Investment Simulation</p>
        </div>

        {error && (
          <div className="alert-box alert-error">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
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

          <div className="form-group" style={{ marginBottom: '1.75rem' }}>
            <label className="form-label" htmlFor="password-input">Password</label>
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

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.85rem' }}
            disabled={loading}
          >
            {loading ? 'Authenticating...' : 'Sign In'}
            <ArrowRight size={18} />
          </button>
        </form>

        {/* Demo Credentials Helper */}
        <div style={styles.helperCard}>
          <h4 style={styles.helperTitle}>Demo Accounts</h4>
          <div style={styles.helperRows}>
            <div style={styles.helperRow}>
              <span>Role: <strong style={{ color: '#f59e0b' }}>Admin</strong></span>
              <span>Email: <code>admin@shopez.com</code></span>
            </div>
            <div style={styles.helperRow}>
              <span>Role: <strong style={{ color: '#6366f1' }}>Trader</strong></span>
              <span>Email: <code>trader@shopez.com</code></span>
            </div>
            <div style={{ ...styles.helperRow, marginTop: '4px', textAlign: 'center', display: 'block', fontSize: '0.75rem' }}>
              Password for both: <code>password123</code>
            </div>
          </div>
        </div>

        <p style={styles.footerText}>
          Don't have an account?{' '}
          <Link to="/register" style={styles.footerLink}>
            Create One
          </Link>
        </p>
      </div>
    </div>
  );
};

const styles = {
  brandHeader: {
    marginBottom: '2rem',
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
  brandTitle: {
    fontSize: '1.8rem',
    fontWeight: '700',
    color: '#f8fafc',
    letterSpacing: '-0.02em',
  },
  brandSubtitle: {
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
  helperCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    border: '1px dashed rgba(255, 255, 255, 0.06)',
    borderRadius: '8px',
    padding: '1rem',
    marginBottom: '1.5rem',
    textAlign: 'left',
  },
  helperTitle: {
    fontSize: '0.8rem',
    fontWeight: '700',
    textTransform: 'uppercase',
    color: '#94a3b8',
    marginBottom: '0.5rem',
    letterSpacing: '0.05em',
  },
  helperRows: {
    fontSize: '0.8rem',
    color: '#cbd5e1',
  },
  helperRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '0.25rem',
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

export default Login;
