import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Users, CalendarDays, Building2, TrendingUp, Download, RefreshCw, Trophy, Star, Loader2 } from 'lucide-react';
import { generateReportPDF } from '../../utils/pdf';
import api from '../../services/api';

const AdminAnalytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [exporting, setExporting] = useState(false);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/analytics/dashboard');
      if (res.data) setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAnalytics(); }, []);

  // Branded PDF report (shared layout in utils/pdf.js)
  const handleExportPDF = () => {
    try {
      setExporting(true);
      const st = data?.stats || {};
      const occ = st.totalBooths > 0 ? Math.round((st.occupiedBooths / st.totalBooths) * 100) : 0;
      const stamp = new Date().toLocaleString('en-GB', { dateStyle: 'long', timeStyle: 'short' });
      generateReportPDF({
        title: 'Platform Analytics',
        subtitle: 'Performance report',
        meta: [`Generated ${stamp}`, 'Source: MongoDB (live)'],
        summary: [
          { label: 'Total users', value: st.totalUsers || 0 },
          { label: 'Total expos', value: st.totalExpos || 0 },
          { label: 'Registrations', value: st.totalRegistrations || 0 },
          { label: 'Exhibitors', value: `${st.approvedExhibitors || 0} / ${st.totalExhibitors || 0}` },
          { label: 'Booth occupancy', value: `${occ}%` },
          { label: 'Sessions', value: st.totalSessions || 0 },
        ],
        sections: [
          {
            heading: 'Expos by status',
            empty: 'No expo data yet.',
            columns: [
              { header: 'Status', w: 3, get: (r) => r._id || r.status },
              { header: 'Expos', w: 1, align: 'right', get: (r) => r.count },
            ],
            rows: data?.analytics?.exposByStatus || [],
          },
          {
            heading: 'Most popular sessions',
            empty: 'No session data yet.',
            columns: [
              { header: '#', w: 0.5, get: (_, i) => i + 1 },
              { header: 'Session', w: 3, get: (r) => r.title },
              { header: 'Topic', w: 1.6, get: (r) => r.topic || 'General' },
              { header: 'Location', w: 1.6, get: (r) => r.location },
              { header: 'Attendance', w: 1.4, align: 'right', get: (r) => `${r.attendeeCount || 0} / ${r.capacity || '-'}` },
            ],
            rows: data?.analytics?.mostPopularSessions || [],
          },
        ],
        filename: `EventSphere-Analytics-${new Date().toISOString().slice(0, 10)}.pdf`,
      });
    } catch (err) {
      console.error('PDF generation failed:', err);
      alert('PDF generate nahi ho saka.');
    } finally {
      setExporting(false);
    }
  };

  const stats = data?.stats || { totalUsers: 0, totalExpos: 0, totalExhibitors: 0, approvedExhibitors: 0, totalAttendees: 0, totalBooths: 0, occupiedBooths: 0, availableBooths: 0, totalRegistrations: 0, totalSessions: 0 };
  const analytics = data?.analytics || {};
  const occupancyPct = stats.totalBooths > 0 ? Math.round((stats.occupiedBooths / stats.totalBooths) * 100) : 0;

  const STAT_CARDS = [
    { label: 'Total Users', value: stats.totalUsers, icon: <Users size={22} />, color: 'var(--primary-text)', subtitle: 'Across all roles' },
    { label: 'Total Expos', value: stats.totalExpos, icon: <CalendarDays size={22} />, color: 'var(--primary-text)', subtitle: 'Published & scheduled' },
    { label: 'Exhibitors', value: stats.totalExhibitors, icon: <Building2 size={22} />, color: 'var(--success-text)', subtitle: `${stats.approvedExhibitors} approved` },
    { label: 'Registrations', value: stats.totalRegistrations, icon: <TrendingUp size={22} />, color: '#0891B2', subtitle: 'Event attendees' },
    { label: 'Total Booths', value: stats.totalBooths, icon: <BarChart3 size={22} />, color: 'var(--warning-text)', subtitle: `${stats.availableBooths} available` },
    { label: 'Sessions', value: stats.totalSessions, icon: <Trophy size={22} />, color: '#EC4899', subtitle: 'Keynotes & panels' },
  ];

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '6rem', color: 'var(--text-muted)' }}>
        <Loader2 size={40} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 1rem' }} />
        <p>Loading analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
        <BarChart3 size={48} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
        <p style={{ color: 'var(--danger-text)', marginBottom: '1rem' }}>{error}</p>
        <button onClick={fetchAnalytics} className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
          <RefreshCw size={14} /> Retry
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Header UI */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem' }}>Platform Analytics</h2>
          <p style={{ color: 'var(--text-muted)' }}>Comprehensive performance overview across all expos, exhibitors, and registrations.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button onClick={fetchAnalytics} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <RefreshCw size={14} /> Refresh
          </button>
          <button 
            onClick={handleExportPDF} 
            disabled={exporting}
            className="btn btn-primary" 
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', opacity: exporting ? 0.7 : 1 }}
          >
            {exporting ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Download size={14} />} 
            {exporting ? 'Generating PDF...' : 'Export Report'}
          </button>
        </div>
      </div>

      {/* Dashboard View */}
      <div>
        <div className="stats-grid" style={{ marginBottom: '2rem' }}>
          {STAT_CARDS.map((s) => (
            <div key={s.label} className="stat-card">
              <div className="stat-info">
                <span className="stat-label">{s.label}</span>
                <span className="stat-value">{s.value?.toLocaleString()}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{s.subtitle}</span>
              </div>
              <div className="stat-icon-wrapper" style={{ color: s.color }}>{s.icon}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Booth Occupancy</h3>
              <span className="badge badge-info">{occupancyPct}%</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
              <div style={{ position: 'relative', width: 100, height: 100, flexShrink: 0 }}>
                <svg viewBox="0 0 36 36" width="100" height="100">
                  <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="var(--border)" strokeWidth="3" />
                  <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="var(--primary-text)" strokeWidth="3" strokeDasharray={`${occupancyPct}, 100`} strokeLinecap="round" />
                </svg>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.1rem', color: 'var(--primary)' }}>
                  {occupancyPct}%
                </div>
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {[
                  { label: 'Occupied', value: stats.occupiedBooths, color: 'var(--primary-text)' },
                  { label: 'Available', value: stats.availableBooths, color: 'var(--success-text)' },
                  { label: 'Total', value: stats.totalBooths, color: 'var(--text-muted)' },
                ].map((item) => (
                  <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: item.color, display: 'inline-block' }} />
                      {item.label}
                    </div>
                    <span style={{ fontWeight: 700, color: item.color }}>{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Expo Status Distribution</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {analytics?.exposByStatus && analytics.exposByStatus.length > 0 ? (
                analytics.exposByStatus.map((statusGroup) => {
                  const maxCount = Math.max(...analytics.exposByStatus.map((s) => s.count));
                  const pct = maxCount > 0 ? Math.round((statusGroup.count / maxCount) * 100) : 0;
                  const colors = { published: 'var(--success-text)', draft: '#F59E0B', upcoming: 'var(--primary-text)', completed: 'var(--text-muted)' };
                  const color = colors[statusGroup._id] || 'var(--text-muted)';
                  return (
                    <div key={statusGroup._id}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                        <span style={{ fontWeight: 600, fontSize: '0.875rem', textTransform: 'capitalize' }}>{statusGroup._id || 'Unspecified'}</span>
                        <span style={{ fontWeight: 700, fontSize: '0.875rem', color }}>{statusGroup.count}</span>
                      </div>
                      <div style={{ height: '6px', backgroundColor: 'var(--surface-3)', borderRadius: '999px', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${pct}%`, backgroundColor: color, borderRadius: '999px' }} />
                      </div>
                    </div>
                  );
                })
              ) : (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  <CalendarDays size={32} style={{ margin: '0 auto 0.5rem', opacity: 0.3 }} />
                  <p style={{ fontSize: '0.875rem' }}>No expo data available</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: '2rem' }}>
          <div className="card-header">
            <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Trophy size={18} style={{ color: '#F59E0B' }} /> Most Popular Sessions
            </h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {analytics?.mostPopularSessions && analytics.mostPopularSessions.length > 0 ? (
              analytics.mostPopularSessions.map((session, idx) => {
                const capPct = session.capacity > 0 ? Math.min(100, Math.round((session.attendeeCount / session.capacity) * 100)) : 0;
                return (
                  <div key={session._id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem 1rem', backgroundColor: 'var(--surface-2)', borderRadius: 'var(--radius-md)' }}>
                    <div style={{ width: 28, height: 28, borderRadius: '50%', backgroundColor: idx === 0 ? '#F59E0B' : idx === 1 ? 'var(--text-faint)' : idx === 2 ? '#CD7F32' : 'var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.75rem', color: idx < 3 ? '#fff' : 'var(--text-muted)', flexShrink: 0 }}>
                      {idx + 1}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.2rem' }}>{session.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                        {session.topic && <span>{session.topic} · </span>}
                        {session.location && <span>📍 {session.location}</span>}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ flex: 1, height: '4px', backgroundColor: 'var(--surface-3)', borderRadius: '999px', overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${capPct}%`, backgroundColor: capPct > 85 ? 'var(--danger-text)' : 'var(--primary-text)', borderRadius: '999px' }} />
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                          {session.attendeeCount} / {session.capacity || '∞'}
                        </span>
                      </div>
                    </div>
                    <span className="badge badge-success">{capPct}% full</span>
                  </div>
                );
              })
            ) : (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                <p>No session data available yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="card">
        <div className="card-header"><h3 className="card-title">Quick Management</h3></div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem' }}>
          {[
            { to: '/admin/expos', label: 'Manage Expos', icon: <CalendarDays size={15} /> },
            { to: '/admin/exhibitors', label: 'Review Exhibitors', icon: <Building2 size={15} /> },
            { to: '/admin/booths', label: 'Configure Booths', icon: <BarChart3 size={15} /> },
            { to: '/admin/schedule', label: 'Schedule Sessions', icon: <Users size={15} /> },
            { to: '/admin/feedback', label: 'View Feedback', icon: <Star size={15} /> },
          ].map((link) => (
            <Link key={link.to} to={link.to} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'flex-start' }}>
              {link.icon} {link.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;