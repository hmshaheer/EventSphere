import React from 'react';
import { Link } from 'react-router-dom';
import { Store, Users, Calendar, ShieldAlert, PlusCircle, ArrowUpRight } from 'lucide-react';
import api from '../../services/api';
import usePolling from '../../hooks/usePolling';
import CountUp from '../../components/fx/CountUp';
import StatTiles from '../../components/StatTiles';

const AdminDashboard = () => {
  const { data: s, live } = usePolling(async () => (await api.get('/analytics/dashboard')).data.stats, 15000);
  return (
    <div style={{ maxWidth: '1050px', margin: '0 auto', paddingBottom: '4rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Header */}
      <div>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.025em', margin: '0 0 4px 0' }}>Admin Command Center</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', margin: 0 }}>Monitor system performance, review company requests, and manage floor space.</p>
      </div>

      {/* Stats Overview Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
        
        <div style={{ backgroundColor: 'var(--surface)', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--primary-text)', marginBottom: '10px' }}>
            <Store size={22} />
            <span style={{ fontSize: '0.75rem', fontWeight: 700, backgroundColor: 'var(--primary-soft)', color: 'var(--primary-text)', padding: '2px 8px', borderRadius: '12px' }}>Inventory</span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text)' }}><CountUp to={s?.totalBooths} /></div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 500, marginTop: '2px' }}>Total Exhibition Booths</div>
        </div>

        <div style={{ backgroundColor: 'var(--surface)', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--success-text)', marginBottom: '10px' }}>
            <Users size={22} />
            <span style={{ fontSize: '0.75rem', fontWeight: 700, backgroundColor: 'var(--success-soft)', color: 'var(--success-text)', padding: '2px 8px', borderRadius: '12px' }}>Registered</span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text)' }}><CountUp to={s?.totalExhibitors} /></div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 500, marginTop: '2px' }}>Registered Exhibitors</div>
        </div>

        <div style={{ backgroundColor: 'var(--surface)', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--warning-text)', marginBottom: '10px' }}>
            <ShieldAlert size={22} />
            <span style={{ fontSize: '0.75rem', fontWeight: 700, backgroundColor: 'var(--warning-soft)', color: 'var(--warning-text)', padding: '2px 8px', borderRadius: '12px' }}>Pending</span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text)' }}><CountUp to={s?.pendingBooths} /></div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 500, marginTop: '2px' }}>Booth Applications</div>
        </div>

      </div>

      <StatTiles
        live={live}
        items={[
          { label: 'Total users', value: s?.totalUsers, tone: 'violet' },
          { label: 'Expos', value: s?.totalExpos, tone: 'cyan' },
          { label: 'Assigned booths', value: s?.occupiedBooths, tone: 'green' },
          { label: 'Company approvals waiting', value: s?.pendingCompanies, tone: 'amber' },
          { label: 'Product approvals waiting', value: s?.pendingProducts, tone: 'pink' },
          { label: 'Exhibitor applications waiting', value: s?.pendingApplications, tone: 'indigo' },
        ]}
      />

      {/* Quick Action Navigation */}
      <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', padding: '1.75rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text)', margin: '0 0 1.25rem 0' }}>Quick Management Links</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
          
          <Link to="/admin/booths" style={{ textDecoration: 'none', backgroundColor: 'var(--surface-2)', border: '1px solid var(--border)', padding: '1.25rem', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'border-color 0.2s' }}>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--text)', fontSize: '0.98rem' }}>Booth Allocations</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '2px' }}>Create, edit, or assign booths</div>
            </div>
            <ArrowUpRight size={18} color="var(--primary-text)" />
          </Link>

          <Link to="/admin/expos" style={{ textDecoration: 'none', backgroundColor: 'var(--surface-2)', border: '1px solid var(--border)', padding: '1.25rem', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--text)', fontSize: '0.98rem' }}>Event Schedules</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '2px' }}>Manage upcoming expos</div>
            </div>
            <ArrowUpRight size={18} color="var(--primary-text)" />
          </Link>

        </div>
      </div>

    </div>
  );
};

export default AdminDashboard;