import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Building2, Globe, Mail, Search } from 'lucide-react';

const AttendeeCompanies = () => {
  const { showToast } = useToast();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const fetchPublicCompanies = async () => {
    try {
      const res = await api.get('/companies/public');
      const data = res.data?.companies || res.data || [];
      setCompanies(data);
    } catch (err) {
      showToast('Failed to load verified companies catalog', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPublicCompanies();
  }, []);

  const filteredCompanies = companies.filter((comp) => {
    const matchesSearch = comp.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          comp.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || comp.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = ['All', ...new Set(companies.map((c) => c.category))];

  if (loading) {
    return <div className="card text-center" style={{ padding: '3rem' }}>Loading verified companies...</div>;
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', paddingBottom: '3rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
          Verified Exhibitor Companies
        </h2>
        <p style={{ color: '#64748b', fontSize: '0.95rem', marginTop: '0.25rem' }}>
          Browse through verified companies participating in the event expo.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap', justifyContent: 'space-between' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '280px' }}>
          <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input
            type="text"
            placeholder="Search companies by name or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', padding: '11px 14px 11px 42px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.95rem' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '0.85rem',
                border: '1px solid',
                cursor: 'pointer',
                backgroundColor: selectedCategory === cat ? '#2563eb' : '#fff',
                color: selectedCategory === cat ? '#fff' : '#475569',
                borderColor: selectedCategory === cat ? '#2563eb' : '#cbd5e1',
                whiteSpace: 'nowrap',
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filteredCompanies.length === 0 ? (
        <div className="card text-center" style={{ padding: '4rem', backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <Building2 size={40} style={{ color: '#94a3b8', marginBottom: '10px' }} />
          <h3 style={{ margin: '0 0 4px 0', color: '#1e293b' }}>No Companies Found</h3>
          <p style={{ color: '#64748b', margin: 0, fontSize: '0.9rem' }}>No verified companies match your search right now.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {filteredCompanies.map((comp) => (
            <div
              key={comp._id}
              className="card"
              style={{
                backgroundColor: '#fff',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', marginBottom: '8px' }}>
                  <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>{comp.companyName}</h3>
                  <span style={{ backgroundColor: '#e0f2fe', color: '#0369a1', padding: '3px 10px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 600, whiteSpace: 'nowrap' }}>
                    {comp.category}
                  </span>
                </div>
                <p style={{ color: '#64748b', fontSize: '0.9rem', margin: '0 0 1.25rem 0', lineHeight: '1.4' }}>
                  {comp.description}
                </p>
              </div>

              <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {comp.contactEmail && (
                  <div style={{ fontSize: '0.85rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Mail size={14} color="#2563eb" /> <b>Email:</b> {comp.contactEmail}
                  </div>
                )}
                {comp.website && (
                  <div style={{ fontSize: '0.85rem', color: '#2563eb', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Globe size={14} /> 
                    <a href={comp.website} target="_blank" rel="noreferrer" style={{ color: '#2563eb', textDecoration: 'none' }}>
                      Visit Website
                    </a>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AttendeeCompanies;