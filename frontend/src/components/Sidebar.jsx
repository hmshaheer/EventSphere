import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { X } from 'lucide-react';

const Sidebar = ({ brandRole, navItems, isOpen, onClose }) => {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="sidebar-mobile-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-brand">
          <Link to="/" className="sidebar-brand-link">
            <div className="brand-icon">ES</div>
            <div>
              <div className="brand-title">EventSphere</div>
              <span className="brand-role-badge">{brandRole} Portal</span>
            </div>
          </Link>
          {onClose && (
            <button
              type="button"
              className="sidebar-close-mobile-btn"
              onClick={onClose}
              aria-label="Close sidebar"
            >
              <X size={20} />
            </button>
          )}
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={index}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  isActive ? 'nav-item active' : 'nav-item'
                }
              >
                {typeof Icon === 'function' || typeof Icon === 'object' ? (
                  <span className="nav-icon">
                    <Icon size={18} />
                  </span>
                ) : (
                  <span className="nav-icon">{Icon}</span>
                )}
                <span className="nav-label">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-footer-card">
            <div className="footer-version">EventSphere</div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
