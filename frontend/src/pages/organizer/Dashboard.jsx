import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Store, Users, PlusCircle, ArrowUpRight, ClipboardList, CheckCircle } from 'lucide-react';
import api from '../../services/api';
import usePolling from '../../hooks/usePolling';
import CountUp from '../../components/fx/CountUp';
import StatTiles from '../../components/StatTiles';

const OrganizerDashboard = () => {
  const { data: s, live } = usePolling(async () => (await api.get('/analytics/dashboard')).data.stats, 15000);
  return (
    <div style={{ maxWidth: '1050px', margin: '0 auto', paddingBottom: '4rem', display: 'flex', flexDirection: 'column', gap: '2rem', fontFamily: 'Inter, sans-serif' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '1.25rem' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.025em', margin: '0 0 4px 0' }}>Organizer Portal</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', margin: 0 }}>Create exhibitions, manage floor layouts, and process exhibitor booth requests.</p>
        </div>

        <Link to="/organizer/expos" style={{ backgroundColor: 'var(--primary-solid)', color: '#fff', padding: '10px 18px', borderRadius: '10px', fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', boxShadow: '0 4px 6px -1px rgba(37, 99, 235, 0.2)' }}>
          <PlusCircle size={18} /> Create New Event
        </Link>
      </div>

      {/* Quick Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
        
        <div style={{ backgroundColor: 'var(--surface)', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border)', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--primary-text)', marginBottom: '10px' }}>
            <Calendar size={22} />
            <span style={{ fontSize: '0.75rem', fontWeight: 700, backgroundColor: 'var(--primary-soft)', color: 'var(--primary-text)', padding: '2px 8px', borderRadius: '12px' }}>Active</span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text)' }}><CountUp to={s?.myExpos} /></div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 500, marginTop: '2px' }}>Events You Created</div>
        </div>

        <div style={{ backgroundColor: 'var(--surface)', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border)', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--warning-text)', marginBottom: '10px' }}>
            <ClipboardList size={22} />
            <span style={{ fontSize: '0.75rem', fontWeight: 700, backgroundColor: 'var(--warning-soft)', color: 'var(--warning-text)', padding: '2px 8px', borderRadius: '12px' }}>Action Needed</span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text)' }}><CountUp to={s?.pendingBooths} /></div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 500, marginTop: '2px' }}>Pending Booth Requests</div>
        </div>

        <div style={{ backgroundColor: 'var(--surface)', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border)', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--success-text)', marginBottom: '10px' }}>
            <CheckCircle size={22} />
            <span style={{ fontSize: '0.75rem', fontWeight: 700, backgroundColor: 'var(--success-soft)', color: 'var(--success-text)', padding: '2px 8px', borderRadius: '12px' }}>Allocated</span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text)' }}><CountUp to={s?.occupiedBooths} /></div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 500, marginTop: '2px' }}>Assigned Booths</div>
        </div>

      </div>

      <StatTiles
        live={live}
        items={[
          { label: 'All expos', value: s?.totalExpos, tone: 'cyan' },
          { label: 'Sessions scheduled', value: s?.totalSessions, tone: 'violet' },
          { label: 'Exhibitor applications waiting', value: s?.pendingApplications, tone: 'amber' },
          { label: 'Registrations', value: s?.totalRegistrations, tone: 'green' },
        ]}
      />

      {/* Main Operations Links */}
      <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', padding: '1.75rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text)', margin: '0 0 1.25rem 0' }}>Organizer Management Controls</h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
          
          <Link to="/organizer/expos" style={{ textDecoration: 'none', backgroundColor: 'var(--surface-2)', border: '1px solid var(--border)', padding: '1.25rem', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--text)', fontSize: '0.98rem' }}>Manage Events</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '2px' }}>View, edit or launch new expos</div>
            </div>
            <ArrowUpRight size={18} color="var(--primary-text)" />
          </Link>

          <Link to="/organizer/booths" style={{ textDecoration: 'none', backgroundColor: 'var(--surface-2)', border: '1px solid var(--border)', padding: '1.25rem', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--text)', fontSize: '0.98rem' }}>Booths</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '2px' }}>Assign open booths to company applicants</div>
            </div>
            <ArrowUpRight size={18} color="var(--primary-text)" />
          </Link>

        </div>
      </div>

    </div>
  );
};

export default OrganizerDashboard;