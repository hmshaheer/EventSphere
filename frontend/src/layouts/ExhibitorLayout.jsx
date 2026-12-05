import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import {
  LayoutDashboard,
  User,
  FileText,
  Layers,
  PackagePlus,
} from 'lucide-react';

const ExhibitorLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/exhibitor/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/exhibitor/profile', label: 'Company Profile', icon: User },
    { to: '/exhibitor/applications', label: 'Applications', icon: FileText },
    { to: '/exhibitor/booth', label: 'My Assigned Booths', icon: Layers },
    { to: '/exhibitor/products', label: 'Manage Products', icon: PackagePlus },
  ];

  return (
    <div className="app-container">
      <Sidebar
        brandRole="Exhibitor"
        navItems={navItems}
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
      <div className="main-wrapper">
        <Navbar
          pageTitle="Exhibitor Portal"
          onToggleMobileSidebar={() => setMobileOpen((prev) => !prev)}
        />
        <main className="content-viewport">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default ExhibitorLayout;