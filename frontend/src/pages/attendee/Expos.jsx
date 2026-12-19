import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Calendar, MapPin, Users, ChevronRight, Globe, Loader2, LayoutGrid, List } from 'lucide-react';
import api from '../../services/api';


const STATUS_COLORS = {
  published: 'badge-success',
  draft: 'badge-warning',
  upcoming: 'badge-info',
  completed: 'badge-neutral',
};

const AttendeeExpos = () => {
  const [expos, setExpos] = useState([]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [viewMode, setViewMode] = useState('grid');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExpos = async () => {
      try {
        const res = await api.get('/expos');
        if (res.data?.expos) setExpos(res.data.expos);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchExpos();
  }, []);

  const CATEGORIES = ['All', ...Array.from(new Set(expos.map((e) => e.theme).filter(Boolean))).sort()];

  const filtered = expos.filter((e) => {
    const matchesSearch =
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.theme?.toLowerCase().includes(search.toLowerCase()) ||
      e.location?.city?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = activeCategory === 'All' || e.theme === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const formatDate = (dateStr) => {
    if (!dateStr) return 'TBA';
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getRegistrationPercent = (expo) => {
    if (!expo.maxAttendees || !expo.registrationCount) return 0;
    return Math.min(100, Math.round((expo.registrationCount / expo.maxAttendees) * 100));
  };

  const getGradient = (theme) => {
    const gradients = {
      Technology: 'linear-gradient(135deg, var(--primary-text), var(--primary-text))',
      'Clean Energy': 'linear-gradient(135deg, var(--success-text), var(--success-text))',
      Healthcare: 'linear-gradient(135deg, #0891B2, #06B6D4)',
      Aerospace: 'linear-gradient(135deg, var(--primary-text), #3B82F6)',
      Manufacturing: 'linear-gradient(135deg, var(--warning-text), #F59E0B)',
    };
    return gradients[theme] || 'linear-gradient(135deg, var(--primary-text), var(--primary-text))';
  };

  return (
    <div>
      {/* Page Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          Explore Expos & Trade Shows
        </h2>
        <p style={{ color: 'var(--text-muted)' }}>
          Discover major international events, register for free or VIP passes, and plan your visit.
        </p>
      </div>

      {/* Search + Controls */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
          <Search size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="form-input"
            placeholder="Search by name, theme, or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: '2.5rem' }}
          />
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={() => setViewMode('grid')}
            className={`btn btn-sm ${viewMode === 'grid' ? 'btn-primary' : 'btn-secondary'}`}
            title="Grid view"
          >
            <LayoutGrid size={15} />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`btn btn-sm ${viewMode === 'list' ? 'btn-primary' : 'btn-secondary'}`}
            title="List view"
          >
            <List size={15} />
          </button>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            style={{
              padding: '0.4rem 1rem',
              borderRadius: '999px',
              border: '1px solid',
              borderColor: activeCategory === cat ? 'var(--primary)' : 'var(--border-color)',
              backgroundColor: activeCategory === cat ? 'var(--primary)' : 'transparent',
              color: activeCategory === cat ? '#fff' : 'var(--text-muted)',
              cursor: 'pointer',
              fontSize: '0.85rem',
              fontWeight: 600,
              transition: 'all 0.15s',
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Results Count */}
      <div style={{ marginBottom: '1rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
        {loading ? 'Loading...' : `${filtered.length} event${filtered.length !== 1 ? 's' : ''} found`}
      </div>

      {/* Loading State */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
          <Loader2 size={40} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 1rem' }} />
          <p>Loading events...</p>
        </div>
      )}

      {/* Grid/List */}
      {!loading && (
        <div
          style={
            viewMode === 'grid'
              ? { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.5rem' }
              : { display: 'flex', flexDirection: 'column', gap: '1rem' }
          }
        >
          {filtered.map((expo) => {
            const pct = getRegistrationPercent(expo);
            return (
              <div
                key={expo._id}
                className="card"
                style={{
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: viewMode === 'list' ? 'row' : 'column',
                  transition: 'transform 0.15s, box-shadow 0.15s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 8px 24px rgba(79,70,229,0.15)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '';
                }}
              >
                {/* Expo Banner */}
                <div
                  style={{
                    background: getGradient(expo.theme),
                    height: viewMode === 'grid' ? '120px' : '100%',
                    width: viewMode === 'list' ? '140px' : '100%',
                    minWidth: viewMode === 'list' ? '140px' : undefined,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '1rem',
                    flexShrink: 0,
                  }}
                >
                  <Globe size={40} color="rgba(255,255,255,0.7)" />
                </div>

                <div style={{ padding: '1.25rem', flex: 1 }}>
                  {/* Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <div>
                      <span className={`badge ${STATUS_COLORS[expo.status] || 'badge-info'}`} style={{ marginBottom: '0.4rem', display: 'inline-block', textTransform: 'capitalize' }}>
                        {expo.status}
                      </span>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, lineHeight: 1.3 }}>{expo.title}</h3>
                    </div>
                    {expo.theme && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600, backgroundColor: 'rgba(79,70,229,0.08)', padding: '0.25rem 0.6rem', borderRadius: '999px', whiteSpace: 'nowrap', marginLeft: '0.5rem' }}>
                        {expo.theme}
                      </span>
                    )}
                  </div>

                  {expo.description && (
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', lineHeight: 1.5, marginBottom: '1rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {expo.description}
                    </p>
                  )}

                  {/* Meta */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '1rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Calendar size={13} />
                      <span>{formatDate(expo.date?.start)}{expo.date?.end ? ` – ${formatDate(expo.date.end)}` : ''}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <MapPin size={13} />
                      <span>{expo.location?.venue ? `${expo.location.venue}, ` : ''}{expo.location?.city || 'TBA'}</span>
                    </div>
                    {expo.registrationCount !== undefined && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Users size={13} />
                        <span>{expo.registrationCount?.toLocaleString()} registered{expo.maxAttendees ? ` / ${expo.maxAttendees?.toLocaleString()} capacity` : ''}</span>
                      </div>
                    )}
                  </div>

                  {/* Capacity Bar */}
                  {expo.maxAttendees > 0 && (
                    <div style={{ marginBottom: '1rem' }}>
                      <div style={{ height: '4px', backgroundColor: 'var(--surface-3)', borderRadius: '999px', overflow: 'hidden' }}>
                        <div
                          style={{
                            height: '100%',
                            width: `${pct}%`,
                            backgroundColor: pct > 85 ? 'var(--danger-text)' : pct > 60 ? '#f59e0b' : 'var(--success-text)',
                            borderRadius: '999px',
                            transition: 'width 0.4s',
                          }}
                        />
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{pct}% capacity filled</div>
                    </div>
                  )}

                  {/* CTA */}
                  <Link
                    to={`/attendee/expos/${expo._id}`}
                    className="btn btn-primary btn-sm"
                    style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', justifyContent: 'center' }}
                  >
                    View Details <ChevronRight size={14} />
                  </Link>
                </div>
              </div>
            );
          })}

          {/* Empty State */}
          {filtered.length === 0 && (
            <div
              style={{
                gridColumn: '1 / -1',
                textAlign: 'center',
                padding: '4rem 2rem',
                color: 'var(--text-muted)',
              }}
            >
              <Globe size={48} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
              <h3 style={{ fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-main)' }}>No expos found</h3>
              <p>Try adjusting your search or category filter.</p>
              <button onClick={() => { setSearch(''); setActiveCategory('All'); }} className="btn btn-secondary" style={{ marginTop: '1rem' }}>
                Clear Filters
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AttendeeExpos;
