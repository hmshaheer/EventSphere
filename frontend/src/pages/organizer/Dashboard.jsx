import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Store, Users, PlusCircle, ArrowUpRight, ClipboardList, CheckCircle } from 'lucide-react';

const OrganizerDashboard = () => {
  return (
    <div style={{ maxWidth: '1050px', margin: '0 auto', paddingBottom: '4rem', display: 'flex', flexDirection: 'column', gap: '2rem', fontFamily: 'Inter, sans-serif' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '1.25rem' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.025em', margin: '0 0 4px 0' }}>Organizer Portal</h2>
          <p style={{ color: '#64748b', fontSize: '0.95rem', margin: 0 }}>Create exhibitions, manage floor layouts, and process exhibitor booth requests.</p>
        </div>

        <Link to="/organizer/expos" style={{ backgroundColor: '#2563eb', color: '#fff', padding: '10px 18px', borderRadius: '10px', fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', boxShadow: '0 4px 6px -1px rgba(37, 99, 235, 0.2)' }}>
          <PlusCircle size={18} /> Create New Event
        </Link>
      </div>

      {/* Quick Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
        
        <div style={{ backgroundColor: '#fff', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#2563eb', marginBottom: '10px' }}>
            <Calendar size={22} />
            <span style={{ fontSize: '0.75rem', fontWeight: 700, backgroundColor: '#eff6ff', color: '#1d4ed8', padding: '2px 8px', borderRadius: '12px' }}>Active</span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a' }}>8</div>
          <div style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: 500, marginTop: '2px' }}>Total Organized Events</div>
        </div>

        <div style={{ backgroundColor: '#fff', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#d97706', marginBottom: '10px' }}>
            <ClipboardList size={22} />
            <span style={{ fontSize: '0.75rem', fontWeight: 700, backgroundColor: '#fef3c7', color: '#b45309', padding: '2px 8px', borderRadius: '12px' }}>Action Needed</span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a' }}>5</div>
          <div style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: 500, marginTop: '2px' }}>Pending Booth Requests</div>
        </div>

        <div style={{ backgroundColor: '#fff', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#16a34a', marginBottom: '10px' }}>
            <CheckCircle size={22} />
            <span style={{ fontSize: '0.75rem', fontWeight: 700, backgroundColor: '#f0fdf4', color: '#15803d', padding: '2px 8px', borderRadius: '12px' }}>Allocated</span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a' }}>18</div>
          <div style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: 500, marginTop: '2px' }}>Assigned Booths</div>
        </div>

      </div>

      {/* Main Operations Links */}
      <div style={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '1.75rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1e293b', margin: '0 0 1.25rem 0' }}>Organizer Management Controls</h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
          
          <Link to="/organizer/expos" style={{ textDecoration: 'none', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', padding: '1.25rem', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.98rem' }}>Manage Events</div>
              <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '2px' }}>View, edit or launch new expos</div>
            </div>
            <ArrowUpRight size={18} color="#2563eb" />
          </Link>

          <Link to="/organizer/booths" style={{ textDecoration: 'none', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', padding: '1.25rem', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.98rem' }}>Booths</div>
              <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '2px' }}>Assign open booths to company applicants</div>
            </div>
            <ArrowUpRight size={18} color="#2563eb" />
          </Link>

        </div>
      </div>

    </div>
  );
};

export default OrganizerDashboard;