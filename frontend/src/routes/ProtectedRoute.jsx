import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * ProtectedRoute guard component
 * @param {Array} allowedRoles - Optional list of permitted user roles
 */
const ProtectedRoute = ({ allowedRoles }) => {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--primary)', marginBottom: '0.5rem' }}>
            EventSphere
          </div>
          <p style={{ color: 'var(--text-muted)' }}>Verifying credentials...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If specific roles are required, verify user's role
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    // Redirect to the user's appropriate role dashboard
    const roleRoutes = {
      admin: '/admin/dashboard',
      organizer: '/organizer/dashboard',
      exhibitor: '/exhibitor/dashboard',
      attendee: '/attendee/dashboard',
    };
    const defaultRoleRoute = roleRoutes[user.role] || '/';
    return <Navigate to={defaultRoleRoute} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
