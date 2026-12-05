import React from 'react';
import { Link } from 'react-router-dom';
import { Store, Users, Calendar, ShieldAlert, PlusCircle, ArrowUpRight } from 'lucide-react';

const AdminDashboard = () => {
  return (
    <div style={{ maxWidth: '1050px', margin: '0 auto', paddingBottom: '4rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Header */}
      <div>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.025em', margin: '0 0 4px 0' }}>Admin Command Center</h2>
        <p style={{ color: '#64748b', fontSize: '0.95rem', margin: 0 }}>Monitor system performance, review company requests, and manage floor space.</p>
      </div>

      {/* Stats Overview Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
        
        <div style={{ backgroundColor: '#fff', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#2563eb', marginBottom: '10px' }}>
            <Store size={22} />
            <span style={{ fontSize: '0.75rem', fontWeight: 700, backgroundColor: '#eff6ff', color: '#1d4ed8', padding: '2px 8px', borderRadius: '12px' }}>Inventory</span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a' }}>24</div>
          <div style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: 500, marginTop: '2px' }}>Total Exhibition Booths</div>
        </div>

        <div style={{ backgroundColor: '#fff', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#16a34a', marginBottom: '10px' }}>
            <Users size={22} />
            <span style={{ fontSize: '0.75rem', fontWeight: 700, backgroundColor: '#f0fdf4', color: '#15803d', padding: '2px 8px', borderRadius: '12px' }}>Registered</span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a' }}>12</div>
          <div style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: 500, marginTop: '2px' }}>Active Companies</div>
        </div>

        <div style={{ backgroundColor: '#fff', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#d97706', marginBottom: '10px' }}>
            <ShieldAlert size={22} />
            <span style={{ fontSize: '0.75rem', fontWeight: 700, backgroundColor: '#fef3c7', color: '#b45309', padding: '2px 8px', borderRadius: '12px' }}>Pending</span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a' }}>3</div>
          <div style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: 500, marginTop: '2px' }}>Booth Applications</div>
        </div>

      </div>

      {/* Quick Action Navigation */}
      <div style={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '1.75rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1e293b', margin: '0 0 1.25rem 0' }}>Quick Management Links</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
          
          <Link to="/admin/booths" style={{ textDecoration: 'none', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', padding: '1.25rem', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'border-color 0.2s' }}>
            <div>
              <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.98rem' }}>Booth Allocations</div>
              <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '2px' }}>Create, edit, or assign booths</div>
            </div>
            <ArrowUpRight size={18} color="#2563eb" />
          </Link>

          <Link to="/admin/events" style={{ textDecoration: 'none', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', padding: '1.25rem', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.98rem' }}>Event Schedules</div>
              <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '2px' }}>Manage upcoming expos</div>
            </div>
            <ArrowUpRight size={18} color="#2563eb" />
          </Link>

        </div>
      </div>

    </div>
  );
};

export default AdminDashboard;