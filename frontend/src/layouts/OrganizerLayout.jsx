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
  Ticket,
} from 'lucide-react';

const OrganizerLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/organizer/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/organizer/expos', label: 'Expos Management', icon: Building },
    { to: '/organizer/booths', label: 'Booth Allocations', icon: Layers },
    { to: '/organizer/schedule', label: 'Schedule & Sessions', icon: Calendar },
    { to: '/organizer/registrations', label: 'Registrations', icon: Ticket },
    { to: '/organizer/analytics', label: 'Analytics', icon: BarChart3 },
  ];

  return (
    <div className="app-container">
      <Sidebar
        brandRole="Organizer"
        navItems={navItems}
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
      <div className="main-wrapper">
        <Navbar
          pageTitle="Organizer Portal"
          onToggleMobileSidebar={() => setMobileOpen((prev) => !prev)}
        />
        <main className="content-viewport">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default OrganizerLayout;