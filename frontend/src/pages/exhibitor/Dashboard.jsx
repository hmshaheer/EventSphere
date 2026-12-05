import React from 'react';
import { Link } from 'react-router-dom';
import { Store, Building2, Send, ArrowRight, CheckCircle2 } from 'lucide-react';

const ExhibitorDashboard = () => {
  return (
    <div style={{ maxWidth: '1050px', margin: '0 auto', paddingBottom: '4rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Header */}
      <div>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.025em', margin: '0 0 4px 0' }}>Exhibitor Portal Overview</h2>
        <p style={{ color: '#64748b', fontSize: '0.95rem', margin: 0 }}>Welcome! Submit booth applications and keep your company info up to date.</p>
      </div>

      {/* Main Feature Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
        
        {/* Booth Portal Card */}
        <div style={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '1.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ width: '42px', height: '42px', backgroundColor: '#eff6ff', borderRadius: '10px', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
              <Store size={22} />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.5rem' }}>Apply for Exhibition Booths</h3>
            <p style={{ color: '#64748b', fontSize: '0.88rem', lineHeight: '1.5', margin: '0 0 1.5rem 0' }}>
              Browse available spaces per event, request preferred floor locations, and check application status.
            </p>
          </div>
          <Link to="/exhibitor/booth" style={{ backgroundColor: '#2563eb', color: '#fff', padding: '10px 18px', borderRadius: '10px', fontWeight: 600, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '0.9rem' }}>
            Open Booth Portal <ArrowRight size={16} />
          </Link>
        </div>

        {/* Company Profile Card */}
        <div style={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '1.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ width: '42px', height: '42px', backgroundColor: '#f0fdf4', borderRadius: '10px', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
              <Building2 size={22} />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.5rem' }}>Company Profile & Details</h3>
            <p style={{ color: '#64748b', fontSize: '0.88rem', lineHeight: '1.5', margin: '0 0 1.5rem 0' }}>
              Keep company name, description, industry type, and contact details accurate for attendee directory listing.
            </p>
          </div>
          <Link to="/exhibitor/profile" style={{ backgroundColor: '#f8fafc', color: '#1e293b', border: '1px solid #cbd5e1', padding: '10px 18px', borderRadius: '10px', fontWeight: 600, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '0.9rem' }}>
            Manage Company Profile <ArrowRight size={16} />
          </Link>
        </div>

      </div>

    </div>
  );
};

export default ExhibitorDashboard;