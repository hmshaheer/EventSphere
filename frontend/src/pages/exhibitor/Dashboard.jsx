import React from 'react';
import { Link } from 'react-router-dom';
import { Store, Building2, Send, ArrowRight, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';
import usePolling from '../../hooks/usePolling';
import useLiveStats from '../../hooks/useLiveStats';
import StatTiles from '../../components/StatTiles';

const ExhibitorDashboard = () => {
  const { stats: pub } = useLiveStats();
  const { data: apps, live } = usePolling(async () => {
    const res = await api.get('/exhibitors/applications');
    return res.data?.applications || [];
  }, 15000);
  const count = (st) => (apps ? apps.filter((a) => a.status === st).length : undefined);
  return (
    <div style={{ maxWidth: '1050px', margin: '0 auto', paddingBottom: '4rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Header */}
      <div>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.025em', margin: '0 0 4px 0' }}>Exhibitor Portal Overview</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', margin: 0 }}>Welcome! Submit booth applications and keep your company info up to date.</p>
      </div>

      <StatTiles
        live={live}
        items={[
          { label: 'My applications pending', value: count('pending'), tone: 'amber' },
          { label: 'My applications approved', value: count('approved'), tone: 'green' },
          { label: 'My applications rejected', value: count('rejected'), tone: 'pink' },
          { label: 'Free booths right now', value: pub?.booths?.available, tone: 'cyan' },
        ]}
      />

      {/* Main Feature Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
        
        {/* Booth Portal Card */}
        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', padding: '1.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ width: '42px', height: '42px', backgroundColor: 'var(--primary-soft)', borderRadius: '10px', color: 'var(--primary-text)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
              <Store size={22} />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text)', marginBottom: '0.5rem' }}>Apply for Exhibition Booths</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: '1.5', margin: '0 0 1.5rem 0' }}>
              Browse available spaces per event, request preferred floor locations, and check application status.
            </p>
          </div>
          <Link to="/exhibitor/booth" style={{ backgroundColor: 'var(--primary-solid)', color: '#fff', padding: '10px 18px', borderRadius: '10px', fontWeight: 600, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '0.9rem' }}>
            Open Booth Portal <ArrowRight size={16} />
          </Link>
        </div>

        {/* Company Profile Card */}
        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', padding: '1.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ width: '42px', height: '42px', backgroundColor: 'var(--success-soft)', borderRadius: '10px', color: 'var(--success-text)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
              <Building2 size={22} />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text)', marginBottom: '0.5rem' }}>Company Profile & Details</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: '1.5', margin: '0 0 1.5rem 0' }}>
              Keep company name, description, industry type, and contact details accurate for attendee directory listing.
            </p>
          </div>
          <Link to="/exhibitor/profile" style={{ backgroundColor: 'var(--surface-2)', color: 'var(--text)', border: '1px solid var(--border-strong)', padding: '10px 18px', borderRadius: '10px', fontWeight: 600, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '0.9rem' }}>
            Manage Company Profile <ArrowRight size={16} />
          </Link>
        </div>

      </div>

    </div>
  );
};

export default ExhibitorDashboard;