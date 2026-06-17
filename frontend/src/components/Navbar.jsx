import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { TrendingUp, Briefcase, Settings, LogOut, User as UserIcon } from 'lucide-react';

const Navbar = () => {
  const { user, logout, portfolio } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav style={styles.nav} className="glass-panel">
      <div style={styles.container}>
        {/* Brand Logo */}
        <Link to="/dashboard" style={styles.logo}>
          <TrendingUp size={24} color="#6366f1" />
          <span style={styles.logoText}>ShopEZ <span style={styles.logoHighlight}>Stock</span></span>
        </Link>

        {/* Links */}
        <div style={styles.links}>
          <NavLink 
            to="/dashboard" 
            style={({ isActive }) => isActive ? { ...styles.link, ...styles.activeLink } : styles.link}
          >
            <TrendingUp size={18} />
            <span>Market</span>
          </NavLink>
          <NavLink 
            to="/portfolio" 
            style={({ isActive }) => isActive ? { ...styles.link, ...styles.activeLink } : styles.link}
          >
            <Briefcase size={18} />
            <span>Portfolio</span>
          </NavLink>
          {user.role === 'ADMIN' && (
            <NavLink 
              to="/admin" 
              style={({ isActive }) => isActive ? { ...styles.link, ...styles.activeLink } : styles.link}
            >
              <Settings size={18} />
              <span>Admin Panel</span>
            </NavLink>
          )}
        </div>

        {/* User Stats & Logout */}
        <div style={styles.userSection}>
          <div style={styles.userInfo}>
            <div style={styles.balanceContainer}>
              <span style={styles.balanceLabel}>Virtual Balance</span>
              <span style={styles.balanceVal}>
                ${portfolio.balance !== undefined ? portfolio.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}
              </span>
            </div>
            <div style={styles.userProfile}>
              <div style={styles.profileAvatar}>
                <UserIcon size={16} />
              </div>
              <div style={styles.profileText}>
                <div style={styles.username}>{user.username}</div>
                <span className={`badge ${user.role === 'ADMIN' ? 'badge-admin' : 'badge-user'}`} style={styles.roleBadge}>
                  {user.role}
                </span>
              </div>
            </div>
          </div>
          <button onClick={handleLogout} style={styles.logoutBtn} title="Sign Out">
            <LogOut size={18} />
            <span style={styles.logoutText}>Logout</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    height: '76px',
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    padding: '0 2rem',
    borderTopLeftRadius: '0',
    borderTopRightRadius: '0',
    borderLeft: 'none',
    borderRight: 'none',
    borderTop: 'none',
    position: 'sticky',
    top: '0',
    zIndex: '100',
    margin: '0',
  },
  container: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    maxWidth: '1280px',
    margin: '0 auto',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    textDecoration: 'none',
    fontSize: '1.4rem',
    fontWeight: '700',
    color: '#f8fafc',
  },
  logoText: {
    letterSpacing: '-0.02em',
  },
  logoHighlight: {
    color: '#6366f1',
    fontWeight: '400',
  },
  links: {
    display: 'flex',
    gap: '1rem',
  },
  link: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    color: '#94a3b8',
    textDecoration: 'none',
    fontSize: '0.95rem',
    fontWeight: '500',
    padding: '0.5rem 1rem',
    borderRadius: '8px',
    transition: 'all 0.2s ease',
  },
  activeLink: {
    color: '#f8fafc',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    border: '1px solid rgba(255, 255, 255, 0.06)',
  },
  userSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem',
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem',
    borderRight: '1px solid rgba(255, 255, 255, 0.08)',
    paddingRight: '1.5rem',
  },
  balanceContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
  },
  balanceLabel: {
    fontSize: '0.75rem',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  balanceVal: {
    fontSize: '1.15rem',
    fontWeight: '700',
    color: '#10b981',
  },
  userProfile: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  profileAvatar: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    backgroundColor: '#1a2030',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#6366f1',
  },
  profileText: {
    display: 'flex',
    flexDirection: 'column',
  },
  username: {
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#f8fafc',
    lineHeight: '1.2',
  },
  roleBadge: {
    fontSize: '0.65rem',
    padding: '0 4px',
    borderRadius: '3px',
    alignSelf: 'flex-start',
    marginTop: '2px',
  },
  logoutBtn: {
    background: 'none',
    border: 'none',
    color: '#64748b',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    fontSize: '0.9rem',
    fontWeight: '600',
    padding: '0.5rem',
    borderRadius: '6px',
    transition: 'all 0.2s ease',
  },
  logoutText: {
    display: 'inline',
  }
};

export default Navbar;
