import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Package, Building2, Tag, DollarSign, Search } from 'lucide-react';

const AttendeeProducts = () => {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Fetch approved public products
  const fetchPublicProducts = async () => {
    try {
      const res = await api.get('/products/public');
      // Support both array or object response formats safely
      const data = res.data?.products || res.data || [];
      setProducts(data);
    } catch (err) {
      showToast('Failed to load public products catalog', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPublicProducts();
  }, []);

  // Filter products based on search term and category
  const filteredProducts = products.filter((prod) => {
    const matchesSearch = prod.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          prod.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || prod.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Extract unique categories for filter options
  const categories = ['All', ...new Set(products.map((p) => p.category))];

  if (loading) {
    return <div className="card text-center" style={{ padding: '3rem' }}>Loading approved products catalog...</div>;
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', paddingBottom: '3rem' }}>
      
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text)', margin: 0 }}>
          Event Expo Product Catalog
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '0.25rem' }}>
          Explore verified hardware, software, and innovations showcased by approved exhibitors.
        </p>
      </div>

      {/* Search & Filters Bar */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap', justifyContent: 'space-between' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '280px' }}>
          <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }} />
          <input
            type="text"
            placeholder="Search products by name or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', padding: '11px 14px 11px 42px', borderRadius: '8px', border: '1px solid var(--border-strong)', fontSize: '0.95rem' }}
          />
        </div>

        {/* Category Filter */}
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
                backgroundColor: selectedCategory === cat ? 'var(--primary-text)' : '#fff',
                color: selectedCategory === cat ? '#fff' : 'var(--text-soft)',
                borderColor: selectedCategory === cat ? 'var(--primary-text)' : 'var(--border-strong)',
                whiteSpace: 'nowrap',
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="card text-center" style={{ padding: '4rem', backgroundColor: 'var(--surface)', borderRadius: '12px', border: '1px solid var(--border)' }}>
          <Package size={40} style={{ color: 'var(--text-faint)', marginBottom: '10px' }} />
          <h3 style={{ margin: '0 0 4px 0', color: 'var(--text)' }}>No Products Found</h3>
          <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.9rem' }}>No approved products match your search criteria right now.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {filteredProducts.map((prod) => (
            <div
              key={prod._id}
              className="card"
              style={{
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: '12px',
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
              }}
            >
              <div>
                {prod.image ? (
                  <img
                    src={prod.image}
                    alt={prod.name}
                    style={{ width: '100%', height: '170px', objectFit: 'cover', borderRadius: '8px', marginBottom: '1rem' }}
                  />
                ) : (
                  <div style={{ width: '100%', height: '170px', backgroundColor: 'var(--surface-3)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem', color: 'var(--text-faint)' }}>
                    <Package size={32} />
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', marginBottom: '8px' }}>
                  <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: 'var(--text)' }}>{prod.name}</h3>
                  <span style={{ backgroundColor: 'var(--success-soft)', color: 'var(--success-text)', padding: '3px 10px', borderRadius: '6px', fontSize: '0.85rem', fontWeight: 700, whiteSpace: 'nowrap' }}>
                    ${prod.price}
                  </span>
                </div>

                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '0 0 1.25rem 0', lineHeight: '1.4' }}>
                  {prod.description}
                </p>
              </div>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-soft)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Tag size={14} color="var(--primary-text)" /> <b>Category:</b> {prod.category}
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-soft)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Building2 size={14} color="var(--primary-text)" /> <b>Exhibitor Company:</b> {prod.company?.companyName || 'Verified Exhibitor'}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default AttendeeProducts;