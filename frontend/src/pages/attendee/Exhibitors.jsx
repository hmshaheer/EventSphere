import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Building2, Globe, MapPin, MessageCircle, Loader2, Filter } from 'lucide-react';
import api from '../../services/api';


const AVATAR_COLORS = [
  'var(--primary-text)', 'var(--primary-text)', 'var(--success-text)', '#0891B2', 'var(--warning-text)', 'var(--danger-text)', 'var(--primary-text)', '#0D9488',
];

const getAvatarColor = (name) => {
  if (!name) return AVATAR_COLORS[0];
  const idx = name.charCodeAt(0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx];
};

const getInitials = (name) => {
  if (!name) return '?';
  return name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
};

const AttendeeExhibitors = () => {
  const [exhibitors, setExhibitors] = useState([]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExhibitors = async () => {
      try {
        const res = await api.get('/exhibitors');
        if (res.data?.exhibitors) setExhibitors(res.data.exhibitors);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchExhibitors();
  }, []);

  const CATEGORIES = ['All', ...Array.from(new Set(exhibitors.filter((e) => e.status === 'approved').map((e) => e.category).filter(Boolean))).sort()];

  const filtered = exhibitors.filter(
    (e) =>
      e.status === 'approved' &&
      (e.companyName.toLowerCase().includes(search.toLowerCase()) ||
        e.category?.toLowerCase().includes(search.toLowerCase()) ||
        e.description?.toLowerCase().includes(search.toLowerCase())) &&
      (activeCategory === 'All' || e.category === activeCategory)
  );

  return (
    <div>
      {/* Page Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem' }}>Exhibitors Directory</h2>
        <p style={{ color: 'var(--text-muted)' }}>
          Discover innovative companies, explore showcased products, and connect with technical representatives.
        </p>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: '1.25rem' }}>
        <Search size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input
          type="text"
          className="form-input"
          placeholder="Search by company name, sector, or keyword..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ paddingLeft: '2.5rem' }}
        />
      </div>

      {/* Category Filter */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.75rem', alignItems: 'center' }}>
        <Filter size={14} style={{ color: 'var(--text-muted)' }} />
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            style={{
              padding: '0.35rem 0.9rem',
              borderRadius: '999px',
              border: '1px solid',
              borderColor: activeCategory === cat ? 'var(--primary)' : 'var(--border-color)',
              backgroundColor: activeCategory === cat ? 'var(--primary)' : 'transparent',
              color: activeCategory === cat ? '#fff' : 'var(--text-muted)',
              cursor: 'pointer',
              fontSize: '0.82rem',
              fontWeight: 600,
              transition: 'all 0.15s',
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Count */}
      <div style={{ marginBottom: '1rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
        {loading ? 'Loading...' : `${filtered.length} exhibitor${filtered.length !== 1 ? 's' : ''} found`}
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
          <Loader2 size={36} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 1rem' }} />
          <p>Loading exhibitors...</p>
        </div>
      )}

      {!loading && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {filtered.map((ex) => (
            <div
              key={ex._id}
              className="card"
              style={{ display: 'flex', flexDirection: 'column', transition: 'transform 0.15s, box-shadow 0.15s' }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(79,70,229,0.12)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                {/* Company Avatar */}
                <div
                  style={{
                    width: 52, height: 52, borderRadius: '12px',
                    backgroundColor: getAvatarColor(ex.companyName),
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#fff', fontWeight: 800, fontSize: '1.1rem', flexShrink: 0,
                  }}
                >
                  {getInitials(ex.companyName)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, lineHeight: 1.3, margin: 0 }}>{ex.companyName}</h3>
                    <span className="badge badge-success" style={{ flexShrink: 0, fontSize: '0.7rem' }}>Approved</span>
                  </div>
                  <span style={{ display: 'inline-block', marginTop: '0.25rem', fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600, backgroundColor: 'rgba(79,70,229,0.08)', padding: '0.15rem 0.5rem', borderRadius: '999px' }}>
                    {ex.category}
                  </span>
                </div>
              </div>

              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', lineHeight: 1.6, marginBottom: '1rem', flex: 1 }}>
                {ex.description}
              </p>

              {/* Meta */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', marginBottom: '1.25rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {ex.boothNumber && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <MapPin size={12} />
                    <span>Booth {ex.boothNumber}</span>
                  </div>
                )}
                {ex.website && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Globe size={12} />
                    <a href={ex.website} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', textDecoration: 'none' }}>
                      {ex.website.replace('https://', '')}
                    </a>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <Link to="/attendee/floor-plan" className="btn btn-secondary btn-sm" style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.4rem', justifyContent: 'center' }}>
                  <MapPin size={13} /> Find on Map
                </Link>
              </div>
            </div>
          ))}

          {filtered.length === 0 && (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
              <Building2 size={48} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
              <h3 style={{ fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-main)' }}>No exhibitors found</h3>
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

export default AttendeeExhibitors;
