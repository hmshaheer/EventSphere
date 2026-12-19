import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Building2, Package, CheckCircle, XCircle } from 'lucide-react';

const AdminProducts = () => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('companies'); // 'companies' | 'products'
  const [companies, setCompanies] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [compRes, prodRes] = await Promise.all([
        api.get('/companies'),
        api.get('/products/all'),
      ]);
      if (compRes.data?.companies) setCompanies(compRes.data.companies);
      if (prodRes.data?.products) setProducts(prodRes.data.products);
    } catch (err) {
      showToast('Failed to fetch data for moderation', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCompanyStatus = async (id, status) => {
    try {
      const res = await api.put(`/companies/${id}/status`, { status });
      showToast(res.data?.message || `Company ${status} successfully!`, 'success');
      setCompanies(companies.map((c) => (c._id === id ? { ...c, status } : c)));
    } catch (err) {
      showToast('Failed to update company status', 'error');
    }
  };

  const handleProductStatus = async (id, status) => {
    try {
      const res = await api.put(`/products/${id}/status`, { status });
      showToast(res.data?.message || `Product ${status} successfully!`, 'success');
      setProducts(products.map((p) => (p._id === id ? { ...p, status } : p)));
    } catch (err) {
      showToast('Failed to update product status', 'error');
    }
  };

  if (loading) return <div className="card text-center" style={{ padding: '2rem' }}>Loading Admin Panel...</div>;

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', paddingBottom: '3rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text)', margin: 0 }}>
          Admin Moderation Dashboard
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '0.25rem' }}>
          Approve or reject company profiles and product submissions.
        </p>
      </div>

      {/* Tabs Navigation */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', borderBottom: '2px solid var(--border)', paddingBottom: '0.5rem' }}>
        <button
          onClick={() => setActiveTab('companies')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            fontWeight: 600,
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            backgroundColor: activeTab === 'companies' ? 'var(--primary-text)' : 'transparent',
            color: activeTab === 'companies' ? '#fff' : 'var(--text-muted)',
          }}
        >
          <Building2 size={18} />
          Companies ({companies.filter((c) => c.status === 'pending').length} Pending)
        </button>

        <button
          onClick={() => setActiveTab('products')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            fontWeight: 600,
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            backgroundColor: activeTab === 'products' ? 'var(--primary-text)' : 'transparent',
            color: activeTab === 'products' ? '#fff' : 'var(--text-muted)',
          }}
        >
          <Package size={18} />
          Products ({products.filter((p) => p.status === 'pending').length} Pending)
        </button>
      </div>

      {/* TAB 1: COMPANIES */}
      {activeTab === 'companies' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {companies.length === 0 ? (
            <div className="card text-center" style={{ padding: '2rem', color: 'var(--text-muted)' }}>No companies found.</div>
          ) : (
            companies.map((comp) => (
              <div
                key={comp._id}
                style={{
                  backgroundColor: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: '12px',
                  padding: '1.25rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1rem',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: 'var(--text)' }}>{comp.companyName}</h3>
                    <span className={`badge ${comp.status === 'approved' ? 'badge-success' : comp.status === 'rejected' ? 'badge-danger' : 'badge-warning'}`} style={{ textTransform: 'capitalize' }}>
                      {comp.status}
                    </span>
                  </div>
                  <p style={{ margin: '4px 0 8px 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>{comp.description}</p>
                  <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.85rem', color: 'var(--text-soft)' }}>
                    <span><b>Category:</b> {comp.category}</span>
                    <span><b>Email:</b> {comp.contactEmail}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => handleCompanyStatus(comp._id, 'approved')}
                    className="btn btn-primary btn-sm"
                    style={{ backgroundColor: 'var(--success-text)', borderColor: 'var(--success-text)', display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    <CheckCircle size={16} /> Approve
                  </button>
                  <button
                    onClick={() => handleCompanyStatus(comp._id, 'rejected')}
                    className="btn btn-outline btn-sm"
                    style={{ color: 'var(--danger-text)', borderColor: 'var(--danger-border)', display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    <XCircle size={16} /> Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 2: PRODUCTS */}
      {activeTab === 'products' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {products.length === 0 ? (
            <div className="card text-center" style={{ padding: '2rem', color: 'var(--text-muted)' }}>No products found.</div>
          ) : (
            products.map((prod) => (
              <div
                key={prod._id}
                style={{
                  backgroundColor: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: '12px',
                  padding: '1.25rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1rem',
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                    <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: 'var(--text)' }}>{prod.name}</h3>
                    <span className={`badge ${prod.status === 'approved' ? 'badge-success' : prod.status === 'rejected' ? 'badge-danger' : 'badge-warning'}`} style={{ textTransform: 'capitalize' }}>
                      {prod.status}
                    </span>
                  </div>

                  {/* Company & Exhibitor Details Tag */}
                  <div style={{ backgroundColor: 'var(--surface-3)', padding: '8px 12px', borderRadius: '6px', display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Building2 size={15} color="var(--primary-text)" />
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text)' }}>
                        Company: <span style={{ color: 'var(--primary-text)' }}>{prod.company?.companyName || 'N/A'}</span>
                      </span>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', paddingLeft: '23px' }}>
                      Exhibitor Owner: <b>{prod.company?.user?.name || 'Unknown'}</b> ({prod.company?.user?.email || prod.company?.contactEmail || 'No Email'})
                    </div>
                  </div>

                  <p style={{ margin: '0 0 8px 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>{prod.description}</p>
                  
                  <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.85rem', color: 'var(--text-soft)' }}>
                    <span><b>Category:</b> {prod.category}</span>
                    <span><b>Price:</b> ${prod.price}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => handleProductStatus(prod._id, 'approved')}
                    className="btn btn-primary btn-sm"
                    style={{ backgroundColor: 'var(--success-text)', borderColor: 'var(--success-text)', display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    <CheckCircle size={16} /> Approve
                  </button>
                  <button
                    onClick={() => handleProductStatus(prod._id, 'rejected')}
                    className="btn btn-outline btn-sm"
                    style={{ color: 'var(--danger-text)', borderColor: 'var(--danger-border)', display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    <XCircle size={16} /> Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

    </div>
  );
};

export default AdminProducts;