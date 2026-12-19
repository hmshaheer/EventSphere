import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import AdminLayout from '../layouts/AdminLayout';
import OrganizerLayout from '../layouts/OrganizerLayout';
import ExhibitorLayout from '../layouts/ExhibitorLayout';
import AttendeeLayout from '../layouts/AttendeeLayout';

// Guard
import ProtectedRoute from './ProtectedRoute';

// Public & Auth Pages
import Home from '../pages/Home';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import ForgotPassword from '../pages/auth/ForgotPassword';
import ResetPassword from '../pages/auth/ResetPassword';
import Profile from '../pages/Profile';
import About from '../pages/About';
import FAQ from '../pages/FAQ';

// Admin Pages
import AdminDashboard from '../pages/admin/Dashboard';
import UserManagement from '../pages/admin/UserManagement';
import AdminProducts from '../pages/admin/Products';
import AdminExpos from '../pages/admin/Expos';
import AdminBooths from '../pages/admin/Booths'; // Admin booth management & assignment
import AdminSchedule from '../pages/admin/Schedule';
import AdminAnalytics from '../pages/admin/Analytics';
import AdminRegistrations from '../pages/admin/Registrations';

// Organizer Pages
import OrganizerDashboard from '../pages/organizer/Dashboard';
import OrganizerBooths from '../pages/organizer/Booths'; // Read-only view for organizers

// Exhibitor Pages
import ExhibitorDashboard from '../pages/exhibitor/Dashboard';
import ExhibitorProfile from '../pages/exhibitor/Profile';
import ExhibitorApplications from '../pages/exhibitor/Applications';
import ExhibitorBooth from '../pages/exhibitor/Booth'; // Assigned booths view for exhibitors
import ExhibitorProducts from '../pages/exhibitor/AddProduct';

// Attendee Pages
import AttendeeDashboard from '../pages/attendee/Dashboard';
import AttendeeExpos from '../pages/attendee/Expos';
import AttendeeExpoDetails from '../pages/attendee/ExpoDetails';
import AttendeeCompanies from '../pages/attendee/Companies';
import AttendeeProducts from '../pages/attendee/Products';
import AttendeeFloorPlan from '../pages/attendee/FloorPlan'; // Floor plan & booths view for attendees
import AttendeeSchedule from '../pages/attendee/Schedule';
import AttendeeTickets from '../pages/attendee/MyTickets';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/faq" element={<FAQ />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />

      {/* Admin Protected Routes */}
      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="expos" element={<AdminExpos />} />
          <Route path="booths" element={<AdminBooths />} />
          <Route path="schedule" element={<AdminSchedule />} />
          <Route path="registrations" element={<AdminRegistrations />} />
          <Route path="analytics" element={<AdminAnalytics />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Route>

      {/* Organizer Protected Routes */}
      <Route element={<ProtectedRoute allowedRoles={['admin', 'organizer']} />}>
        <Route path="/organizer" element={<OrganizerLayout />}>
          <Route index element={<Navigate to="/organizer/dashboard" replace />} />
          <Route path="dashboard" element={<OrganizerDashboard />} />
          <Route path="expos" element={<AdminExpos />} />
          <Route path="booths" element={<OrganizerBooths />} />
          <Route path="schedule" element={<AdminSchedule />} />
          <Route path="registrations" element={<AdminRegistrations />} />
          <Route path="analytics" element={<AdminAnalytics />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Route>

      {/* Exhibitor Protected Routes */}
      <Route element={<ProtectedRoute allowedRoles={['admin', 'exhibitor']} />}>
        <Route path="/exhibitor" element={<ExhibitorLayout />}>
          <Route index element={<Navigate to="/exhibitor/dashboard" replace />} />
          <Route path="dashboard" element={<ExhibitorDashboard />} />
          <Route path="profile" element={<ExhibitorProfile />} />
          <Route path="applications" element={<ExhibitorApplications />} />
          <Route path="booth" element={<ExhibitorBooth />} />
          <Route path="products" element={<ExhibitorProducts />} />
        </Route>
      </Route>

      {/* Attendee Protected Routes */}
      <Route element={<ProtectedRoute allowedRoles={['admin', 'attendee']} />}>
        <Route path="/attendee" element={<AttendeeLayout />}>
          <Route index element={<Navigate to="/attendee/dashboard" replace />} />
          <Route path="dashboard" element={<AttendeeDashboard />} />
          <Route path="expos" element={<AttendeeExpos />} />
          <Route path="expos/:id" element={<AttendeeExpoDetails />} />
          <Route path="exhibitors" element={<AttendeeCompanies />} />
          <Route path="products" element={<AttendeeProducts />} />
          <Route path="floor-plan" element={<AttendeeFloorPlan />} />
          <Route path="schedule" element={<AttendeeSchedule />} />
          <Route path="tickets" element={<AttendeeTickets />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Route>

      {/* 404 Fallback */}
      <Route
        path="*"
        element={
          <div style={{ padding: '4rem 2rem', textAlign: 'center' }}>
            <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>404 - Page Not Found</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              The requested page does not exist or has been moved.
            </p>
            <a href="/" className="btn btn-primary">
              Return to Homepage
            </a>
          </div>
        }
      />
    </Routes>
  );
};

export default AppRoutes;