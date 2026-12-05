import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Plus, CheckCircle, Building2, Store, Edit3, Trash2, Check, X, Layers, DollarSign } from 'lucide-react';

const AdminBooths = () => {
  const { showToast } = useToast();
  const [booths, setBooths] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [formData, setFormData] = useState({ boothNumber: '', size: '', price: '' });
  const [editingId, setEditingId] = useState(null);
  const [editFormData, setEditFormData] = useState({ boothNumber: '', size: '', price: '' });

  const fetchBooths = async () => {
    try {
      const res = await api.get('/admin/booths');
      if (res.data?.booths) setBooths(res.data.booths);
    } catch (err) {
      showToast('Failed to fetch booths', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooths();
  }, []);

  const handleCreateBooth = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/booths', formData);
      showToast(res.data?.message || 'Booth created successfully!', 'success');
      setFormData({ boothNumber: '', size: '', price: '' });
      fetchBooths();
    } catch (err) {
      showToast('Failed to create booth', 'error');
    }
  };

  const handleAssign = async (boothId, companyId) => {
    try {
      const res = await api.put(`/admin/booths/${boothId}/assign`, { companyId });
      showToast(res.data?.message || 'Booth assigned successfully!', 'success');
      fetchBooths();
    } catch (err) {
      showToast('Failed to assign booth', 'error');
    }
  };

  const handleEditClick = (booth) => {
    setEditingId(booth._id);
    setEditFormData({
      boothNumber: booth.boothNumber,
      size: booth.size,
      price: booth.price,
    });
  };

  const handleUpdate = async (id) => {
    try {
      const res = await api.put(`/admin/booths/${id}`, editFormData);
      showToast(res.data?.message || 'Booth updated successfully', 'success');
      setEditingId(null);
      fetchBooths();
    } catch (err) {
      showToast('Failed to update booth', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this booth?')) return;
    try {
      await api.delete(`/admin/booths/${id}`);
      showToast('Booth deleted successfully', 'success');
      setBooths(booths.filter((b) => b._id !== id));
    } catch (err) {
      showToast('Failed to delete booth', 'error');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', color: '#64748b', fontSize: '1rem', fontWeight: 500 }}>
        Loading booth inventory...
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1050px', margin: '0 auto', paddingBottom: '4rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderBottom: '1px solid #e2e8f0', paddingBottom: '1.25rem' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.025em', margin: '0 0 6px 0' }}>Booth Management</h2>
          <p style={{ color: '#64748b', fontSize: '0.95rem', margin: 0 }}>Create spaces, oversee company applications, and assign exhibition booths.</p>
        </div>
        <div style={{ backgroundColor: '#eff6ff', color: '#1d4ed8', padding: '6px 14px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 600, border: '1px solid #dbeafe' }}>
          Total Booths: {booths.length}
        </div>
      </div>

      {/* Create Booth Card */}
      <div style={{ backgroundColor: '#ffffff', padding: '1.75rem', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.03)' }}>
        <h3 style={{ margin: '0 0 1.25rem 0', fontSize: '1.1rem', fontWeight: 700, color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Store size={20} color="#2563eb" /> Add New Exhibition Booth
        </h3>
        <form onSubmit={handleCreateBooth} style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.2fr 1fr auto', gap: '1rem', alignItems: 'center' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#64748b', marginBottom: '6px', textTransform: 'uppercase' }}>Booth Number</label>
            <input
              type="text"
              required
              placeholder="e.g. A-101"
              value={formData.boothNumber}
              onChange={(e) => setFormData({ ...formData, boothNumber: e.target.value })}
              style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#64748b', marginBottom: '6px', textTransform: 'uppercase' }}>Dimensions / Size</label>
            <input
              type="text"
              required
              placeholder="e.g. 10x10 sq ft"
              value={formData.size}
              onChange={(e) => setFormData({ ...formData, size: e.target.value })}
              style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#64748b', marginBottom: '6px', textTransform: 'uppercase' }}>Price ($)</label>
            <input
              type="number"
              required
              placeholder="e.g. 1500"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc' }}
            />
          </div>
          <div style={{ alignSelf: 'flex-end' }}>
            <button type="submit" style={{ backgroundColor: '#2563eb', color: '#fff', border: 'none', padding: '11px 22px', borderRadius: '10px', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Plus size={18} /> Create Booth
            </button>
          </div>
        </form>
      </div>

      {/* Booths Inventory */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {booths.map((booth) => (
          <div key={booth._id} style={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
            
            {editingId === booth._id ? (
              <div style={{ padding: '1.5rem', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <h4 style={{ margin: 0, fontWeight: 700, color: '#2563eb' }}>Edit Booth Details</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                  <input
                    type="text"
                    value={editFormData.boothNumber}
                    onChange={(e) => setEditFormData({ ...editFormData, boothNumber: e.target.value })}
                    style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#fff' }}
                  />
                  <input
                    type="text"
                    value={editFormData.size}
                    onChange={(e) => setEditFormData({ ...editFormData, size: e.target.value })}
                    style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#fff' }}
                  />
                  <input
                    type="number"
                    value={editFormData.price}
                    onChange={(e) => setEditFormData({ ...editFormData, price: e.target.value })}
                    style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#fff' }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                  <button onClick={() => handleUpdate(booth._id)} style={{ backgroundColor: '#2563eb', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
                    <Check size={16} /> Save Changes
                  </button>
                  <button onClick={() => setEditingId(null)} style={{ backgroundColor: '#fff', color: '#475569', border: '1px solid #cbd5e1', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
                    <X size={16} /> Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                      <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>Booth {booth.boothNumber}</span>
                      <span style={{ 
                        fontSize: '0.72rem', padding: '3px 10px', borderRadius: '20px', fontWeight: 700, textTransform: 'uppercase',
                        backgroundColor: booth.status === 'assigned' ? '#dcfce7' : booth.status === 'pending' ? '#fef3c7' : '#f1f5f9',
                        color: booth.status === 'assigned' ? '#15803d' : booth.status === 'pending' ? '#b45309' : '#475569'
                      }}>
                        {booth.status}
                      </span>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.9rem', color: '#475569', fontWeight: 500 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <Layers size={15} /> Size: <strong>{booth.size}</strong>
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <DollarSign size={15} /> Price: <strong>${booth.price}</strong>
                      </span>
                    </div>

                    {booth.status === 'assigned' && booth.assignedTo && (
                      <div style={{ marginTop: '10px', padding: '8px 12px', backgroundColor: '#f0fdf4', borderRadius: '8px', border: '1px solid #bbf7d0', display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#15803d', fontSize: '0.9rem', fontWeight: 600 }}>
                        <Building2 size={16} /> Assigned Company: {booth.assignedTo.companyName || booth.assignedTo.name}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => handleEditClick(booth)} style={{ backgroundColor: '#f8fafc', color: '#2563eb', border: '1px solid #e2e8f0', padding: '7px 12px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 600 }}>
                      <Edit3 size={15} /> Edit
                    </button>
                    <button onClick={() => handleDelete(booth._id)} style={{ backgroundColor: '#fef2f2', color: '#dc2626', border: '1px solid #fee2e2', padding: '7px 12px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 600 }}>
                      <Trash2 size={15} /> Delete
                    </button>
                  </div>
                </div>

                {/* Company Applications Section */}
                {booth.status !== 'assigned' && (
                  <div style={{ marginTop: '1.25rem', borderTop: '1px solid #f1f5f9', paddingTop: '1rem' }}>
                    <p style={{ fontSize: '0.82rem', fontWeight: 700, color: '#64748b', marginBottom: '8px', textTransform: 'uppercase' }}>
                      Company Applications ({booth.applicants?.length || 0})
                    </p>
                    
                    {booth.applicants && booth.applicants.length > 0 ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {booth.applicants.map((comp) => {
                          const companyDisplayName = comp.companyName || 'Registered Company';
                          return (
                            <div key={comp._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f8fafc', padding: '10px 14px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#dbeafe', color: '#1d4ed8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.9rem' }}>
                                  {companyDisplayName.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <div style={{ fontSize: '0.95rem', color: '#0f172a', fontWeight: 800 }}>
                                    {companyDisplayName}
                                  </div>
                                  <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 500 }}>
                                    Contact Person: {comp.name} ({comp.email})
                                  </div>
                                </div>
                              </div>

                              <button
                                onClick={() => handleAssign(booth._id, comp._id)}
                                style={{ backgroundColor: '#16a34a', color: '#fff', border: 'none', padding: '7px 14px', borderRadius: '8px', fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 600 }}
                              >
                                <CheckCircle size={15} /> Assign Booth
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div style={{ fontSize: '0.88rem', color: '#94a3b8', fontStyle: 'italic', backgroundColor: '#f8fafc', padding: '10px 14px', borderRadius: '10px', border: '1px dashed #cbd5e1' }}>
                        No companies have applied for this booth yet.
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

          </div>
        ))}
      </div>

    </div>
  );
};

export default AdminBooths;