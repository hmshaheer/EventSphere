import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, MapPin, Building2, CheckCircle, Clock, Send, Filter, Loader2 } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

const STATUS_FILTERS = ['All', 'Applied', 'Available'];

const ExhibitorApplications = () => {
  const { showToast } = useToast();
  const [expos, setExpos] = useState([]);
  const [appliedExpos, setAppliedExpos] = useState(new Set());
  const [appStatus, setAppStatus] = useState({});
  const [blocker, setBlocker] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const fetchExpos = async () => {
      try {
        const res = await api.get('/expos');
        if (res.data?.expos) setExpos(res.data.expos);
        const a = await api.get('/exhibitors/applications');
        const apps = a.data?.applications || [];
        setAppliedExpos(new Set(apps.map((x) => x.expo?._id || x.expo)));
        setAppStatus(Object.fromEntries(apps.map((x) => [x.expo?._id || x.expo, x.status])));
      } catch (err) {
        setExpos([]);
      } finally {
        setLoading(false);
      }
    };
    fetchExpos();
  }, []);

  const handleApply = async (expoId) => {
    try {
      await api.post(`/exhibitors/applications/${expoId}`);
      setBlocker(null);
    } catch (err) {
      const d = err.response?.data;
      if (d?.code === 'NO_COMPANY_PROFILE' || d?.code === 'COMPANY_NOT_APPROVED') setBlocker(d);
      showToast(d?.message || 'Application could not be submitted.', 'error');
      return;
    }
    setAppliedExpos((prev) => new Set([...prev, expoId]));
    setAppStatus((prev) => ({ ...prev, [expoId]: 'pending' }));
    showToast('Application submitted for organizer review!', 'success');
  };

  const appliedCount = appliedExpos.size;
  const availableCount = expos.length - appliedCount;

  const filtered = expos.filter((expo) => {
    if (filter === 'Applied') return appliedExpos.has(expo._id);
    if (filter === 'Available') return !appliedExpos.has(expo._id);
    return true;
  });

  const formatDate = (dateStr) => {
    if (!dateStr) return 'TBA';
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const THEME_COLORS = {
    Technology: 'var(--primary-text)', 'Clean Energy': 'var(--success-text)', Healthcare: '#0891B2',
    Aerospace: 'var(--primary-text)', Manufacturing: 'var(--warning-text)', Cybersecurity: 'var(--danger-text)',
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem' }}>Expo Applications</h2>
        <p style={{ color: 'var(--text-muted)' }}>Browse upcoming expos, submit vendor participation bids, and track application status.</p>
      </div>

      {/* Stats Bar */}
      <div className="stats-grid" style={{ marginBottom: '2rem', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))' }}>
        {[
          { label: 'Total Expos', value: expos.length, icon: <CalendarDays size={20} />, color: 'var(--primary-text)' },
          { label: 'Applied', value: appliedCount, icon: <CheckCircle size={20} />, color: 'var(--success-text)' },
          { label: 'Available', value: availableCount, icon: <Send size={20} />, color: '#F59E0B' },
        ].map((s) => (
          <div key={s.label} className="stat-card">
            <div className="stat-info">
              <span className="stat-label">{s.label}</span>
              <span className="stat-value">{s.value}</span>
            </div>
            <div className="stat-icon-wrapper" style={{ color: s.color }}>
              {s.icon}
            </div>
          </div>
        ))}
      </div>

      {blocker && (
        <div className="card" style={{ marginBottom: '1.25rem', borderLeft: '4px solid var(--warning-text)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <span>{blocker.message}</span>
          {blocker.code === 'NO_COMPANY_PROFILE' && (
            <Link to="/exhibitor/profile" className="btn btn-primary btn-sm">Company Profile banao</Link>
          )}
        </div>
      )}

      {/* Filter */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', alignItems: 'center' }}>
        <Filter size={14} style={{ color: 'var(--text-muted)' }} />
        {STATUS_FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '0.35rem 0.9rem', borderRadius: '999px', border: '1px solid',
              borderColor: filter === f ? 'var(--primary)' : 'var(--border-color)',
              backgroundColor: filter === f ? 'var(--primary)' : 'transparent',
              color: filter === f ? '#fff' : 'var(--text-muted)',
              cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600, transition: 'all 0.15s',
            }}
          >
            {f}
          </button>
        ))}
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
          <Loader2 size={32} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 0.75rem' }} />
          <p>Loading expos...</p>
        </div>
      )}

      {!loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filtered.map((expo) => {
            const isApplied = appliedExpos.has(expo._id);
            const themeColor = THEME_COLORS[expo.theme] || 'var(--primary-text)';
            return (
              <div key={expo._id} className="card row-card" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', borderLeft: `4px solid ${themeColor}` }}>
                {/* Icon */}
                <div className="row-card-icon" style={{ width: 48, height: 48, borderRadius: '12px', backgroundColor: `color-mix(in srgb, ${themeColor} 15%, transparent)`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Building2 size={22} style={{ color: themeColor }} />
                </div>

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem', flexWrap: 'wrap' }}>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0 }}>{expo.title}</h3>
                    {expo.theme && (
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: '999px', backgroundColor: `color-mix(in srgb, ${themeColor} 15%, transparent)`, color: themeColor }}>
                        {expo.theme}
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '1.25rem', fontSize: '0.82rem', color: 'var(--text-muted)', flexWrap: 'wrap' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <MapPin size={12} /> {expo.location?.venue ? `${expo.location.venue}, ` : ''}{expo.location?.city || 'TBA'}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <CalendarDays size={12} /> {formatDate(expo.date?.start)}
                    </span>
                    <span className={`badge ${expo.status === 'published' ? 'badge-success' : 'badge-info'}`} style={{ fontSize: '0.7rem', textTransform: 'capitalize' }}>
                      {expo.status}
                    </span>
                  </div>
                </div>

                {/* CTA */}
                <div style={{ flexShrink: 0 }}>
                  {isApplied ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, fontSize: '0.875rem', padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)',
                      color: appStatus[expo._id] === 'rejected' ? 'var(--danger-text)' : appStatus[expo._id] === 'approved' ? 'var(--success-text)' : 'var(--warning-text)',
                      backgroundColor: appStatus[expo._id] === 'rejected' ? 'rgba(239,68,68,0.1)' : appStatus[expo._id] === 'approved' ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)' }}>
                      {appStatus[expo._id] === 'approved' ? <CheckCircle size={15} /> : <Clock size={15} />}
                      {appStatus[expo._id] === 'approved' ? 'Approved' : appStatus[expo._id] === 'rejected' ? 'Rejected' : 'Pending review'}
                    </div>
                  ) : expo.status === 'draft' || expo.status === 'completed' ? (
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600, padding: '0.5rem 1rem' }}>
                      {expo.status === 'completed' ? 'Applications closed' : 'Not open yet'}
                    </div>
                  ) : (
                    <button
                      onClick={() => handleApply(expo._id)}
                      className="btn btn-primary btn-sm"
                      style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                    >
                      <Send size={13} /> Apply to Exhibit
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              <CalendarDays size={40} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
              <p>No expos found for this filter.</p>
              <button onClick={() => setFilter('All')} className="btn btn-secondary" style={{ marginTop: '0.75rem' }}>Show All</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ExhibitorApplications;
