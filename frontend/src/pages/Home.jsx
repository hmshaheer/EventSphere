import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Store, Users, ArrowRight, Sparkles, ShieldCheck, Zap } from 'lucide-react';

const Home = () => {
  return (
    <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh', fontFamily: 'Inter, sans-serif' }}>
      
      {/* Hero Section */}
      <section style={{ maxWidth: '1100px', margin: '0 auto', padding: '5rem 1.5rem 4rem 1.5rem', textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', backgroundColor: '#eff6ff', color: '#2563eb', padding: '6px 16px', borderRadius: '30px', fontSize: '0.85rem', fontWeight: 700, marginBottom: '1.5rem', border: '1px solid #dbeafe' }}>
          <Sparkles size={16} /> Next-Gen Exhibition Management
        </div>
        
        <h1 style={{ fontSize: '3rem', fontWeight: 900, color: '#0f172a', letterSpacing: '-0.03em', lineHeight: '1.15', marginBottom: '1.25rem' }}>
          Manage Events, Booths & Exhibitors <br />
          <span style={{ color: '#2563eb' }}>Seamlessly in One Platform</span>
        </h1>
        
        <p style={{ fontSize: '1.15rem', color: '#64748b', maxWidth: '700px', margin: '0 auto 2.5rem auto', lineHeight: '1.6' }}>
          EventSphere powers interactive trade shows, exhibitor booth applications, real-time floor plans, and attendee directories with zero hassle.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <Link to="/register" style={{ backgroundColor: '#2563eb', color: '#fff', padding: '14px 28px', borderRadius: '12px', fontWeight: 700, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px', boxShadow: '0 10px 15px -3px rgba(37, 99, 235, 0.25)' }}>
            Get Started Free <ArrowRight size={18} />
          </Link>
          <Link to="/login" style={{ backgroundColor: '#fff', color: '#1e293b', border: '1px solid #cbd5e1', padding: '14px 28px', borderRadius: '12px', fontWeight: 700, textDecoration: 'none' }}>
            Sign In to Portal
          </Link>
        </div>
      </section>

      {/* Feature Cards Grid */}
      <section style={{ maxWidth: '1100px', margin: '0 auto', padding: '2rem 1.5rem 5rem 1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          
          <div style={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '2rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)' }}>
            <div style={{ width: '48px', height: '48px', backgroundColor: '#eff6ff', borderRadius: '12px', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
              <Store size={24} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.5rem' }}>Exhibitor Portal</h3>
            <p style={{ color: '#64748b', fontSize: '0.92rem', lineHeight: '1.5', margin: 0 }}>
              Book event booths, upload company profile, showcase offerings, and track application approvals in real time.
            </p>
          </div>

          <div style={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '2rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)' }}>
            <div style={{ width: '48px', height: '48px', backgroundColor: '#f0fdf4', borderRadius: '12px', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
              <Users size={24} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.5rem' }}>Attendee Directory</h3>
            <p style={{ color: '#64748b', fontSize: '0.92rem', lineHeight: '1.5', margin: 0 }}>
              Explore exhibition floorplans, view verified participating companies, and locate assigned booths effortlessly.
            </p>
          </div>

          <div style={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '2rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)' }}>
            <div style={{ width: '48px', height: '48px', backgroundColor: '#fef3c7', borderRadius: '12px', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
              <ShieldCheck size={24} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.5rem' }}>Admin Operations</h3>
            <p style={{ color: '#64748b', fontSize: '0.92rem', lineHeight: '1.5', margin: 0 }}>
              Full control over booth allocations, company profile moderation, event listings, and overall platform stats.
            </p>
          </div>

        </div>
      </section>

    </div>
  );
};

export default Home;