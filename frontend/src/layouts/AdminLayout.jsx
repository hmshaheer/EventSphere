import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import {
  LayoutDashboard,
  Building,
  Layers,
  Calendar,
  BarChart3,
  Users,
  Package,
  Ticket,
} from 'lucide-react';

const AdminLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/users', label: 'Users Management', icon: Users },
    { to: '/admin/products', label: 'Product Moderation', icon: Package },
    { to: '/admin/expos', label: 'Expos', icon: Building },
    { to: '/admin/booths', label: 'Booth Management', icon: Layers },
    { to: '/admin/schedule', label: 'Schedules & Sessions', icon: Calendar },
    { to: '/admin/registrations', label: 'Registrations', icon: Ticket },
    { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  ];

  return (
    <div className="app-container">
      <Sidebar
        brandRole="Admin"
        navItems={navItems}
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
      <div className="main-wrapper">
        <Navbar
          pageTitle="Admin Control Center"
          onToggleMobileSidebar={() => setMobileOpen((prev) => !prev)}
        />
        <main className="content-viewport">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;