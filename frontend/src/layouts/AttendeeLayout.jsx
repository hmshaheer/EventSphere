import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import {
  LayoutDashboard,
  Store,
  Layers,
  Calendar,
  Package,
  Compass,
  Ticket,
} from 'lucide-react';

const AttendeeLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/attendee/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/attendee/expos', label: 'Explore Expos', icon: Compass },
    { to: '/attendee/exhibitors', label: 'Verified Exhibitors', icon: Store },
    { to: '/attendee/products', label: 'Products Catalog', icon: Package },
    { to: '/attendee/floor-plan', label: 'Booths', icon: Layers },
    { to: '/attendee/schedule', label: 'Sessions', icon: Calendar },
    { to: '/attendee/tickets', label: 'My Tickets', icon: Ticket },
  ];

  return (
    <div className="app-container">
      <Sidebar
        brandRole="Attendee"
        navItems={navItems}
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
      <div className="main-wrapper">
        <Navbar
          pageTitle="Attendee Portal"
          onToggleMobileSidebar={() => setMobileOpen((prev) => !prev)}
        />
        <main className="content-viewport">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AttendeeLayout;