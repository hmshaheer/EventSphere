import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, UserCheck, Menu } from 'lucide-react';

const Navbar = ({ onToggleMobileSidebar }) => {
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

  const initials = role ? role.slice(0, 2).toUpperCase() : '';

  return (
    <nav className="top-nav">
      <div className="top-nav-left">
        {onToggleMobileSidebar && (
          <button type="button" className="mobile-sidebar-toggle-btn" onClick={onToggleMobileSidebar} aria-label="Open menu">
            <Menu size={22} />
          </button>
        )}
        <Link to="/" className="top-nav-brand">
          <span className="top-nav-mark">ES</span>
          <span>EventSphere</span>
        </Link>
      </div>

      <div className="top-nav-right">
        {role ? (
          <>
            <div className="top-nav-role">
              <span className="top-nav-avatar">{initials}</span>
              <UserCheck size={15} />
              <span>{role}</span>
            </div>
            <button onClick={handleLogout} className="top-nav-logout">
              <LogOut size={16} /> <span className="top-nav-logout-text">Logout</span>
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-outline btn-sm">Login</Link>
            <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
