import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { PackagePlus, Edit3, Trash2, X, Check, Package } from 'lucide-react';

const ExhibitorProducts = () => {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Add Product Form State
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    description: '',
    image: '',
  });
  const [submitting, setSubmitting] = useState(false);

  // Edit State
  const [editingId, setEditingId] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    category: '',
    price: '',
    description: '',
    image: '',
  });

  // Fetch Products
  const fetchMyProducts = async () => {
    try {
      const res = await api.get('/products/my-products');
      if (res.data?.products) setProducts(res.data.products);
    } catch (err) {
      showToast('Failed to fetch your products', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyProducts();
  }, []);

  // Handle Add Product Submission
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/products/add', formData);
      showToast(res.data?.message || 'Product submitted successfully!', 'success');
      setFormData({ name: '', category: '', price: '', description: '', image: '' });
      fetchMyProducts(); // Refresh list
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add product', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Delete
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      showToast('Product deleted successfully', 'success');
      setProducts(products.filter((p) => p._id !== id));
    } catch (err) {
      showToast('Failed to delete product', 'error');
    }
  };

  // Start Edit Mode
  const handleEditClick = (product) => {
    setEditingId(product._id);
    setEditFormData({
      name: product.name,
      category: product.category,
      price: product.price,
      description: product.description,
      image: product.image || '',
    });
  };

  // Save Edit
  const handleUpdate = async (id) => {
    try {
      const res = await api.put(`/products/${id}`, editFormData);
      showToast(res.data?.message || 'Product updated successfully', 'success');
      setEditingId(null);
      fetchMyProducts();
    } catch (err) {
      showToast('Failed to update product', 'error');
    }
  };

  if (loading) return <div className="card text-center" style={{ padding: '2rem' }}>Loading products...</div>;

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', paddingBottom: '3rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* 1. ADD PRODUCT SECTION */}
      <div className="card" style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '2rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.25rem' }}>
          <PackagePlus size={24} color="var(--primary-text)" />
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text)', margin: 0 }}>Add New Product</h2>
        </div>

        <form onSubmit={handleAddSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <input
              type="text"
              required
              placeholder="Product Name *"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              style={{ padding: '10px', borderRadius: '8px', border: '1px solid var(--border-strong)' }}
            />
            <input
              type="text"
              required
              placeholder="Category *"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              style={{ padding: '10px', borderRadius: '8px', border: '1px solid var(--border-strong)' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <input
              type="number"
              required
              placeholder="Price ($) *"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              style={{ padding: '10px', borderRadius: '8px', border: '1px solid var(--border-strong)' }}
            />
            <input
              type="text"
              placeholder="Image URL (Optional)"
              value={formData.image}
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
              style={{ padding: '10px', borderRadius: '8px', border: '1px solid var(--border-strong)' }}
            />
          </div>

          <textarea
            required
            rows="2"
            placeholder="Product Description *"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            style={{ padding: '10px', borderRadius: '8px', border: '1px solid var(--border-strong)' }}
          />

          <button type="submit" disabled={submitting} className="btn btn-primary" style={{ padding: '10px', fontWeight: 600, borderRadius: '8px' }}>
            {submitting ? 'Submitting...' : 'Add Product'}
          </button>
        </form>
      </div>

      {/* 2. VIEW / MANAGE PRODUCTS SECTION */}
      <div>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text)' }}>My Products Catalog</h2>

        {products.length === 0 ? (
          <div className="card text-center" style={{ padding: '2rem', backgroundColor: 'var(--surface)', borderRadius: '12px', border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
            <Package size={36} style={{ marginBottom: '8px', opacity: 0.5 }} />
            <p>No products added yet. Use the form above to add one!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {products.map((product) => (
              <div key={product._id} className="card" style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '1.25rem' }}>
                {editingId === product._id ? (
                  /* Edit Form Mode */
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <h4 style={{ margin: 0, fontWeight: 700, color: 'var(--primary-text)' }}>Edit Product</h4>
                    <input
                      type="text"
                      value={editFormData.name}
                      onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                      style={{ padding: '8px', borderRadius: '6px', border: '1px solid var(--border-strong)' }}
                    />
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      <input
                        type="text"
                        value={editFormData.category}
                        onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value })}
                        style={{ padding: '8px', borderRadius: '6px', border: '1px solid var(--border-strong)' }}
                      />
                      <input
                        type="number"
                        value={editFormData.price}
                        onChange={(e) => setEditFormData({ ...editFormData, price: e.target.value })}
                        style={{ padding: '8px', borderRadius: '6px', border: '1px solid var(--border-strong)' }}
                      />
                    </div>
                    <textarea
                      value={editFormData.description}
                      onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                      style={{ padding: '8px', borderRadius: '6px', border: '1px solid var(--border-strong)' }}
                    />
                    <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                      <button onClick={() => handleUpdate(product._id)} className="btn btn-primary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Check size={16} /> Save
                      </button>
                      <button onClick={() => setEditingId(null)} className="btn btn-outline btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <X size5={16} /> Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Display Mode */
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                        <h4 style={{ margin: 0, fontWeight: 700, fontSize: '1.1rem', color: 'var(--text)' }}>{product.name}</h4>
                        <span
                          className={`badge ${
                            product.status === 'approved' ? 'badge-success' : product.status === 'rejected' ? 'badge-danger' : 'badge-warning'
                          }`}
                          style={{ textTransform: 'capitalize', fontSize: '0.75rem', padding: '2px 8px', borderRadius: '4px' }}
                        >
                          {product.status}
                        </span>
                      </div>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '0 0 8px 0' }}>{product.description}</p>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-soft)', display: 'flex', gap: '1.25rem' }}>
                        <span><b>Category:</b> {product.category}</span>
                        <span><b>Price:</b> ${product.price}</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => handleEditClick(product)} className="btn btn-secondary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Edit3 size={16} /> Edit
                      </button>
                      <button onClick={() => handleDelete(product._id)} className="btn btn-outline btn-sm" style={{ color: 'var(--danger-text)', borderColor: 'var(--danger-border)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Trash2 size={16} /> Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default ExhibitorProducts;