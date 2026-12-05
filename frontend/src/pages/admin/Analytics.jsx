import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Users, CalendarDays, Building2, TrendingUp, Download, RefreshCw, Trophy, Star, Loader2 } from 'lucide-react';
import jsPDF from 'jspdf';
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

  // Professional Pure jsPDF Report Generator (No external table plugins needed)
  const handleExportPDF = () => {
    try {
      setExporting(true);
      const doc = new jsPDF();
      const now = new Date();
      const dateStr = now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      // --- HEADER BANNER ---
      doc.setFillColor(79, 70, 229); // Indigo Brand Color
      doc.rect(0, 0, 210, 30, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(20);
      doc.setFont('helvetica', 'bold');
      doc.text('EventSphere', 14, 19);

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text('Platform Analytics & Performance Report', 196, 19, { align: 'right' });

      // --- SUB-HEADER / META INFO ---
      doc.setTextColor(100, 100, 100);
      doc.setFontSize(9);
      doc.text(`Generated On: ${dateStr} at ${timeStr}`, 14, 40);
      doc.text(`Status: Official System Export`, 196, 40, { align: 'right' });

      doc.setDrawColor(226, 232, 240);
      doc.line(14, 45, 196, 45);

      // --- EXECUTIVE SUMMARY SECTION ---
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(30, 41, 59);
      doc.text('Executive Summary', 14, 56);

      const stats = data?.stats || {};
      const occupancyPct = stats.totalBooths > 0 ? Math.round((stats.occupiedBooths / stats.totalBooths) * 100) : 0;

      let yPos = 65;
      const summaryItems = [
        { label: 'Total Users', value: stats.totalUsers || 0, label2: 'Total Expos', value2: stats.totalExpos || 0 },
        { label: 'Exhibitors', value: `${stats.approvedExhibitors || 0} Approved / ${stats.totalExhibitors || 0} Total`, label2: 'Registrations', value2: stats.totalRegistrations || 0 },
        { label: 'Booth Occupancy', value: `${occupancyPct}% (${stats.occupiedBooths || 0}/${stats.totalBooths || 0})`, label2: 'Total Sessions', value2: stats.totalSessions || 0 }
      ];

      summaryItems.forEach((item) => {
        doc.setFillColor(248, 250, 252);
        doc.roundedRect(14, yPos, 182, 12, 1, 1, 'F');
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(71, 85, 105);
        doc.text(item.label, 18, yPos + 8);
        
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(15, 23, 42);
        doc.text(String(item.value), 75, yPos + 8);

        doc.setFont('helvetica', 'bold');
        doc.setTextColor(71, 85, 105);
        doc.text(item.label2, 110, yPos + 8);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(15, 23, 42);
        doc.text(String(item.value2), 160, yPos + 8);

        yPos += 15;
      });

      // --- POPULAR SESSIONS SECTION ---
      yPos += 10;
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(30, 41, 59);
      doc.text('Top Popular Sessions', 14, yPos);

      yPos += 8;
      // Table Header Background
      doc.setFillColor(15, 23, 42);
      doc.rect(14, yPos, 182, 8, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.text('#', 18, yPos + 5.5);
      doc.text('Session Title', 28, yPos + 5.5);
      doc.text('Topic', 100, yPos + 5.5);
      doc.text('Location', 140, yPos + 5.5);
      doc.text('Attendance', 175, yPos + 5.5);

      yPos += 8;
      const popularSessions = data?.analytics?.mostPopularSessions || [];
      
      if (popularSessions.length > 0) {
        popularSessions.forEach((s, idx) => {
          doc.setFillColor(idx % 2 === 0 ? 255 : 248, idx % 2 === 0 ? 255 : 250, idx % 2 === 0 ? 255 : 252);
          doc.rect(14, yPos, 182, 8, 'F');

          doc.setFont('helvetica', 'normal');
          doc.setTextColor(51, 65, 85);
          doc.text(String(idx + 1), 18, yPos + 5.5);
          doc.text((s.title || 'Untitled').substring(0, 40), 28, yPos + 5.5);
          doc.text((s.topic || 'General').substring(0, 20), 100, yPos + 5.5);
          doc.text((s.location || 'N/A').substring(0, 15), 140, yPos + 5.5);
          doc.text(`${s.attendeeCount || 0} / ${s.capacity || '∞'}`, 175, yPos + 5.5);

          yPos += 8;
        });
      } else {
        doc.rect(14, yPos, 182, 8, 'F');
        doc.setFont('helvetica', 'italic');
        doc.setTextColor(100, 100, 100);
        doc.text('No session data available.', 18, yPos + 5.5);
      }

      // --- FOOTER ---
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(`EventSphere Management Dashboard — Page 1 of 1`, 105, 285, { align: 'center' });

      // Save PDF
      doc.save(`EventSphere-Analytics-Report-${now.toISOString().slice(0, 10)}.pdf`);
    } catch (err) {
      console.error("PDF generation failed:", err);
      alert('Failed to generate professional PDF report.');
    } finally {
      setExporting(false);
    }
  };

  const stats = data?.stats || { totalUsers: 0, totalExpos: 0, totalExhibitors: 0, approvedExhibitors: 0, totalAttendees: 0, totalBooths: 0, occupiedBooths: 0, availableBooths: 0, totalRegistrations: 0, totalSessions: 0 };
  const analytics = data?.analytics || {};
  const occupancyPct = stats.totalBooths > 0 ? Math.round((stats.occupiedBooths / stats.totalBooths) * 100) : 0;

  const STAT_CARDS = [
    { label: 'Total Users', value: stats.totalUsers, icon: <Users size={22} />, color: '#4F46E5', subtitle: 'Across all roles' },
    { label: 'Total Expos', value: stats.totalExpos, icon: <CalendarDays size={22} />, color: '#7C3AED', subtitle: 'Published & scheduled' },
    { label: 'Exhibitors', value: stats.totalExhibitors, icon: <Building2 size={22} />, color: '#059669', subtitle: `${stats.approvedExhibitors} approved` },
    { label: 'Registrations', value: stats.totalRegistrations, icon: <TrendingUp size={22} />, color: '#0891B2', subtitle: 'Event attendees' },
    { label: 'Total Booths', value: stats.totalBooths, icon: <BarChart3 size={22} />, color: '#D97706', subtitle: `${stats.availableBooths} available` },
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
        <p style={{ color: '#ef4444', marginBottom: '1rem' }}>{error}</p>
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
                  <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#e2e8f0" strokeWidth="3" />
                  <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#4F46E5" strokeWidth="3" strokeDasharray={`${occupancyPct}, 100`} strokeLinecap="round" />
                </svg>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.1rem', color: 'var(--primary)' }}>
                  {occupancyPct}%
                </div>
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {[
                  { label: 'Occupied', value: stats.occupiedBooths, color: '#4F46E5' },
                  { label: 'Available', value: stats.availableBooths, color: '#10B981' },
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
                  const colors = { published: '#10B981', draft: '#F59E0B', upcoming: '#4F46E5', completed: '#64748B' };
                  const color = colors[statusGroup._id] || '#64748B';
                  return (
                    <div key={statusGroup._id}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                        <span style={{ fontWeight: 600, fontSize: '0.875rem', textTransform: 'capitalize' }}>{statusGroup._id || 'Unspecified'}</span>
                        <span style={{ fontWeight: 700, fontSize: '0.875rem', color }}>{statusGroup.count}</span>
                      </div>
                      <div style={{ height: '6px', backgroundColor: '#e2e8f0', borderRadius: '999px', overflow: 'hidden' }}>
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
                  <div key={session._id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem 1rem', backgroundColor: '#f8fafc', borderRadius: 'var(--radius-md)' }}>
                    <div style={{ width: 28, height: 28, borderRadius: '50%', backgroundColor: idx === 0 ? '#F59E0B' : idx === 1 ? '#94A3B8' : idx === 2 ? '#CD7F32' : '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.75rem', color: idx < 3 ? '#fff' : 'var(--text-muted)', flexShrink: 0 }}>
                      {idx + 1}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.2rem' }}>{session.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                        {session.topic && <span>{session.topic} · </span>}
                        {session.location && <span>📍 {session.location}</span>}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ flex: 1, height: '4px', backgroundColor: '#e2e8f0', borderRadius: '999px', overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${capPct}%`, backgroundColor: capPct > 85 ? '#ef4444' : '#4F46E5', borderRadius: '999px' }} />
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