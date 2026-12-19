import React from 'react';
import { Link } from 'react-router-dom';
import { Store, Calendar, Search, ArrowRight } from 'lucide-react';
import useLiveStats from '../../hooks/useLiveStats';
import StatTiles from '../../components/StatTiles';

const AttendeeDashboard = () => {
  const { stats: s, live } = useLiveStats();
  return (
    <div style={{ maxWidth: '1050px', margin: '0 auto', paddingBottom: '4rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Header */}
      <div>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.025em', margin: '0 0 4px 0' }}>Attendee Directory Center</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', margin: 0 }}>Discover participating companies, view floorplans, and locate assigned exhibition spaces.</p>
      </div>

      <StatTiles
        live={live}
        items={[
          { label: 'Expos open now', value: s?.liveExpos, tone: 'cyan' },
          { label: 'Sessions', value: s?.sessions, tone: 'violet' },
          { label: 'Approved companies', value: s?.companies, tone: 'green' },
          { label: 'Free booths', value: s?.booths?.available, tone: 'amber' },
        ]}
      />

      {/* Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
        
        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', padding: '1.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ width: '42px', height: '42px', backgroundColor: 'var(--primary-soft)', borderRadius: '10px', color: 'var(--primary-text)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
              <Store size={22} />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text)', marginBottom: '0.5rem' }}>Exhibition Booth Map</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: '1.5', margin: '0 0 1.5rem 0' }}>
              Check booth availability, view assigned company names, and filter layout per event.
            </p>
          </div>
          <Link to="/attendee/floor-plan" style={{ backgroundColor: 'var(--primary-solid)', color: '#fff', padding: '10px 18px', borderRadius: '10px', fontWeight: 600, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '0.9rem' }}>
            View Floor Plan <ArrowRight size={16} />
          </Link>
        </div>

        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', padding: '1.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ width: '42px', height: '42px', backgroundColor: 'var(--success-soft)', borderRadius: '10px', color: 'var(--success-text)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
              <Calendar size={22} />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text)', marginBottom: '0.5rem' }}>Event Directory</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: '1.5', margin: '0 0 1.5rem 0' }}>
              Explore list of active exhibitions, dates, locations, and exhibitor line-ups.
            </p>
          </div>
          <Link to="/attendee/expos" style={{ backgroundColor: 'var(--surface-2)', color: 'var(--text)', border: '1px solid var(--border-strong)', padding: '10px 18px', borderRadius: '10px', fontWeight: 600, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '0.9rem' }}>
            Browse Events <ArrowRight size={16} />
          </Link>
        </div>

      </div>

    </div>
  );
};

export default AttendeeDashboard;