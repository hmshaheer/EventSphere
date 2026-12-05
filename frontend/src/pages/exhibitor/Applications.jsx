import React, { useState, useEffect } from 'react';
import { CalendarDays, MapPin, Building2, CheckCircle, Clock, Send, Filter, Loader2 } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

const STATUS_FILTERS = ['All', 'Applied', 'Available'];

const ExhibitorApplications = () => {
  const { showToast } = useToast();
  const [expos, setExpos] = useState([]);
  const [appliedExpos, setAppliedExpos] = useState(new Set());
  const [pendingExpos] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const fetchExpos = async () => {
      try {
        const res = await api.get('/expos');
        if (res.data?.expos) setExpos(res.data.expos);
        const a = await api.get('/exhibitors/applications');
        setAppliedExpos(new Set((a.data?.applications||[]).map(x=>x.expo?._id || x.expo)));
      } catch (err) {
        setExpos([]);
      } finally {
        setLoading(false);
      }
    };
    fetchExpos();
    fetchExpos();
  }, []);

  const handleApply = async (expoId) => {
    try {
      await api.post(`/exhibitors/applications/${expoId}`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Application could not be submitted.', 'error');
      return;
    }
    setAppliedExpos((prev) => new Set([...prev, expoId]));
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
    Technology: '#4F46E5', 'Clean Energy': '#059669', Healthcare: '#0891B2',
    Aerospace: '#1D4ED8', Manufacturing: '#D97706', Cybersecurity: '#DC2626',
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
          { label: 'Total Expos', value: expos.length, icon: <CalendarDays size={20} />, color: '#4F46E5' },
          { label: 'Applied', value: appliedCount, icon: <CheckCircle size={20} />, color: '#10B981' },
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
            const themeColor = THEME_COLORS[expo.theme] || '#4F46E5';
            return (
              <div key={expo._id} className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', borderLeft: `4px solid ${themeColor}` }}>
                {/* Icon */}
                <div style={{ width: 48, height: 48, borderRadius: '12px', backgroundColor: `${themeColor}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Building2 size={22} style={{ color: themeColor }} />
                </div>

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem', flexWrap: 'wrap' }}>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0 }}>{expo.title}</h3>
                    {expo.theme && (
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: '999px', backgroundColor: `${themeColor}15`, color: themeColor }}>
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
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#10B981', fontWeight: 700, fontSize: '0.875rem', padding: '0.5rem 1rem', backgroundColor: 'rgba(16,185,129,0.1)', borderRadius: 'var(--radius-md)' }}>
                      <CheckCircle size={15} /> Applied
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
