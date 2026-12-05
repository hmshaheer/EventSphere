import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, UserCheck } from 'lucide-react';

const Navbar = () => {
  const navigate = useNavigate();
  const [role, setRole] = useState('');

  useEffect(() => {
    const loadUserRole = () => {
      try {
        let userRole = '';
        const storedUser = localStorage.getItem('userInfo') || localStorage.getItem('user');

        if (storedUser) {
          const parsed = JSON.parse(storedUser);
          userRole = parsed.role;
        } else {
          const token = localStorage.getItem('token');
          if (token) {
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(
              atob(base64)
                .split('')
                .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                .join('')
            );
            const decoded = JSON.parse(jsonPayload);
            userRole = decoded.role;
          }
        }

        if (userRole) {
          setRole(userRole);
        }
      } catch (e) {
        console.error('Failed to parse user role', e);
      }
    };

    loadUserRole();
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <nav
      style={{
        backgroundColor: '#fff',
        borderBottom: '1px solid #e2e8f0',
        padding: '0.75rem 1.5rem',
        display: 'flex',
        justify: 'space-between',
        alignItems: 'center',
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        fontFamily: 'Inter, sans-serif',
      }}
    >
      {/* Brand Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <Link to="/" style={{ fontSize: '1.25rem', fontWeight: 800, color: '#2563eb', textDecoration: 'none' }}>
          EventSphere
        </Link>
      </div>

      {/* Right Side Actions: Role Display & Logout */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {role ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            {/* Role Badge Only */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: '#eff6ff',
                color: '#1d4ed8',
                padding: '6px 14px',
                borderRadius: '20px',
                border: '1px solid #dbeafe',
                fontSize: '0.85rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}
            >
              <UserCheck size={16} />
              <span>{role}</span>
            </div>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              style={{
                backgroundColor: '#fef2f2',
                color: '#dc2626',
                border: '1px solid #fca5a5',
                padding: '7px 14px',
                borderRadius: '10px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.85rem',
                fontWeight: 600,
              }}
            >
              <LogOut size={16} /> Logout
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link
              to="/login"
              style={{
                padding: '7px 16px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                color: '#1e293b',
                textDecoration: 'none',
                fontSize: '0.88rem',
                fontWeight: 600,
              }}
            >
              Login
            </Link>
            <Link
              to="/register"
              style={{
                padding: '7px 16px',
                borderRadius: '8px',
                backgroundColor: '#2563eb',
                color: '#fff',
                textDecoration: 'none',
                fontSize: '0.88rem',
                fontWeight: 600,
              }}
            >
              Register
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;