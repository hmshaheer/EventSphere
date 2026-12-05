import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const initialFormState = {
  title: '',
  description: '',
  theme: '',
  venue: '',
  address: '',
  city: '',
  startDate: '',
  endDate: '',
  totalBooths: 50,
  status: 'draft',
  image: '',
};

const AdminExpos = () => {
  const [expos, setExpos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modals state
  const [modalMode, setModalMode] = useState(null); // 'create' | 'edit' | 'details' | 'delete' | null
  const [selectedExpo, setSelectedExpo] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [formSubmitting, setFormSubmitting] = useState(false);

  // Alerts feedback
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setErrorMsg('');
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  const showError = (msg) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(''), 5000);
  };

  // Format date helper for datetime-local input
  const formatForDateTimeInput = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
  };

  // Fetch all expos directly from MongoDB
  const fetchExpos = async () => {
    setLoading(true);
    try {
      const res = await api.get('/expos');
      if (res.data && res.data.expos) {
        setExpos(res.data.expos);
      }
    } catch (err) {
      console.error('Failed to fetch expos from database:', err);
      showError(err.response?.data?.message || 'Failed to load expos from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpos();
  }, []);

  // Open Create Modal
  const handleOpenCreate = () => {
    setFormData(initialFormState);
    setSelectedExpo(null);
    setModalMode('create');
  };

  // Open Edit Modal
  const handleOpenEdit = (expo) => {
    setSelectedExpo(expo);
    setFormData({
      title: expo.title || '',
      description: expo.description || '',
      theme: expo.theme || '',
      venue: expo.location?.venue || '',
      address: expo.location?.address || '',
      city: expo.location?.city || '',
      startDate: formatForDateTimeInput(expo.date?.start),
      endDate: formatForDateTimeInput(expo.date?.end),
      totalBooths: expo.totalBooths ?? 50,
      status: expo.status || 'draft',
      image: expo.image || '',
    });
    setModalMode('edit');
  };

  // Open View Details Modal
  const handleOpenDetails = (expo) => {
    setSelectedExpo(expo);
    setModalMode('details');
  };

  // Open Delete Confirmation Modal
  const handleOpenDelete = (expo) => {
    setSelectedExpo(expo);
    setModalMode('delete');
  };

  // Close any modal
  const closeModal = () => {
    setModalMode(null);
    setSelectedExpo(null);
    setFormData(initialFormState);
  };

  // Create Expo Submit Handler
  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (new Date(formData.endDate) < new Date(formData.startDate)) {
      showError('End date must be on or after start date.');
      return;
    }

    setFormSubmitting(true);
    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        theme: formData.theme,
        location: {
          venue: formData.venue,
          address: formData.address,
          city: formData.city,
        },
        date: {
          start: new Date(formData.startDate).toISOString(),
          end: new Date(formData.endDate).toISOString(),
        },
        totalBooths: Number(formData.totalBooths) || 0,
        status: formData.status,
        image: formData.image,
      };

      const res = await api.post('/expos', payload);
      closeModal();
      showSuccess(`Expo "${res.data.expo?.title || formData.title}" created successfully.`);
      fetchExpos();
    } catch (err) {
      console.error('Failed to create expo:', err);
      showError(err.response?.data?.message || 'Failed to create expo.');
    } finally {
      setFormSubmitting(false);
    }
  };

  // Edit Expo Submit Handler
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!selectedExpo) return;

    if (new Date(formData.endDate) < new Date(formData.startDate)) {
      showError('End date must be on or after start date.');
      return;
    }

    setFormSubmitting(true);
    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        theme: formData.theme,
        location: {
          venue: formData.venue,
          address: formData.address,
          city: formData.city,
        },
        date: {
          start: new Date(formData.startDate).toISOString(),
          end: new Date(formData.endDate).toISOString(),
        },
        totalBooths: Number(formData.totalBooths) || 0,
        status: formData.status,
        image: formData.image,
      };

      await api.put(`/expos/${selectedExpo._id}`, payload);
      closeModal();
      showSuccess(`Expo "${formData.title}" updated successfully.`);
      fetchExpos();
    } catch (err) {
      console.error('Failed to update expo:', err);
      showError(err.response?.data?.message || 'Failed to update expo.');
    } finally {
      setFormSubmitting(false);
    }
  };

  // Delete Expo Handler
  const handleDeleteConfirm = async () => {
    if (!selectedExpo) return;
    setFormSubmitting(true);
    try {
      await api.delete(`/expos/${selectedExpo._id}`);
      closeModal();
      showSuccess(`Expo "${selectedExpo.title}" and its related data were deleted.`);
      fetchExpos();
    } catch (err) {
      console.error('Failed to delete expo:', err);
      showError(err.response?.data?.message || 'Failed to delete expo.');
    } finally {
      setFormSubmitting(false);
    }
  };

  // Status Badge Helper
  const getStatusBadge = (status) => {
    switch (status) {
      case 'published':
        return <span className="badge badge-success">Published</span>;
      case 'ongoing':
        return <span className="badge badge-info">Ongoing</span>;
      case 'completed':
        return <span className="badge badge-neutral">Completed</span>;
      case 'draft':
      default:
        return <span className="badge badge-warning">Draft</span>;
    }
  };

  // Filtered Expos
  const filteredExpos = expos.filter((expo) => {
    const matchesSearch =
      (expo.title && expo.title.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (expo.theme && expo.theme.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (expo.location?.city && expo.location.city.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (expo.location?.venue && expo.location.venue.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter ? expo.status === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  return (
    <div>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '2rem',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Expos & Event Management</h2>
          <p style={{ color: 'var(--text-muted)' }}>
            Full CRUD management for trade shows, venues, and status lifecycles backed by MongoDB.
          </p>
        </div>
        <button onClick={handleOpenCreate} className="btn btn-primary">
          ➕ Create New Expo
        </button>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="alert alert-success" style={{ marginBottom: '1.5rem' }}>
          <strong>Success:</strong> {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="alert alert-danger" style={{ marginBottom: '1.5rem' }}>
          <strong>Error:</strong> {errorMsg}
        </div>
      )}

      {/* Filter and Search Bar */}
      <div
        className="card"
        style={{
          marginBottom: '1.5rem',
          padding: '1rem',
          display: 'grid',
          gridTemplateColumns: '1fr auto auto',
          gap: '1rem',
          alignItems: 'center',
        }}
      >
        <input
          type="text"
          className="form-input"
          placeholder="Search by title, theme, venue, or city..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select
          className="form-select"
          style={{ minWidth: '150px' }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="ongoing">Ongoing</option>
          <option value="completed">Completed</option>
        </select>
        <button onClick={fetchExpos} className="btn btn-secondary btn-sm" title="Reload from database">
          🔄 Refresh
        </button>
      </div>

      {/* Expos Table */}
      <div className="card">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--primary)', marginBottom: '0.5rem' }}>
              Loading expos from MongoDB...
            </div>
            <p style={{ color: 'var(--text-muted)' }}>Fetching live event catalogue</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Title & Theme</th>
                  <th>Venue & City</th>
                  <th>Dates</th>
                  <th>Booths</th>
                  <th>Status</th>
                  <th>Organized By</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredExpos.map((expo) => (
                  <tr key={expo._id}>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{expo.title}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {expo.theme || 'General'}
                      </div>
                    </td>
                    <td>
                      <div>{expo.location?.venue || 'TBA'}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {expo.location?.city || ''}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.85rem' }}>
                        {expo.date?.start ? new Date(expo.date.start).toLocaleDateString() : 'N/A'} -
                      </div>
                      <div style={{ fontSize: '0.85rem' }}>
                        {expo.date?.end ? new Date(expo.date.end).toLocaleDateString() : 'N/A'}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-info">{expo.totalBooths ?? 0}</span>
                    </td>
                    <td>{getStatusBadge(expo.status)}</td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {expo.createdBy?.name || 'Administrator'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <button
                          onClick={() => handleOpenDetails(expo)}
                          className="btn btn-secondary btn-sm"
                          title="View Expo Details"
                        >
                          👁️ View
                        </button>
                        <button
                          onClick={() => handleOpenEdit(expo)}
                          className="btn btn-secondary btn-sm"
                          title="Edit Expo"
                        >
                          ✏️ Edit
                        </button>
                        <button
                          onClick={() => handleOpenDelete(expo)}
                          className="btn btn-danger btn-sm"
                          title="Delete Expo"
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredExpos.length === 0 && (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem' }}>
                      {searchTerm || statusFilter
                        ? 'No expos match your search or filter criteria.'
                        : 'No expos found in database. Click "+ Create New Expo" to add your first expo.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE / EDIT MODAL */}
      {(modalMode === 'create' || modalMode === 'edit') && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: '1rem',
          }}
        >
          <div
            className="card"
            style={{ width: '100%', maxWidth: '650px', maxHeight: '90vh', overflowY: 'auto' }}
          >
            <div className="card-header">
              <h3 className="card-title">
                {modalMode === 'create' ? 'Create New Expo' : `Edit Expo: ${selectedExpo?.title}`}
              </h3>
              <button onClick={closeModal} className="btn btn-secondary btn-sm">
                ✕
              </button>
            </div>

            <form onSubmit={modalMode === 'create' ? handleCreateSubmit : handleEditSubmit}>
              <div className="form-group">
                <label className="form-label">Expo Title *</label>
                <input
                  type="text"
                  className="form-input"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. World Technology Exhibition 2026"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Theme / Industry *</label>
                <input
                  type="text"
                  className="form-input"
                  required
                  value={formData.theme}
                  onChange={(e) => setFormData({ ...formData, theme: e.target.value })}
                  placeholder="e.g. Artificial Intelligence & Robotics"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea
                  className="form-textarea"
                  rows="3"
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Full description of the expo and audience..."
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Venue Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    value={formData.venue}
                    onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                    placeholder="e.g. Jacob Javits Convention Center"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">City *</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="e.g. New York"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Address (Optional)</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="e.g. 429 11th Ave"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Start Date & Time *</label>
                  <input
                    type="datetime-local"
                    className="form-input"
                    required
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">End Date & Time *</label>
                  <input
                    type="datetime-local"
                    className="form-input"
                    required
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Total Booth Capacity</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    value={formData.totalBooths}
                    onChange={(e) => setFormData({ ...formData, totalBooths: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select
                    className="form-select"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Banner Image URL (Optional)</label>
                <input
                  type="url"
                  className="form-input"
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  placeholder="https://images.example.com/banner.jpg"
                />
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '1rem',
                  marginTop: '1.5rem',
                  borderTop: '1px solid var(--border-color)',
                  paddingTop: '1rem',
                }}
              >
                <button type="button" onClick={closeModal} className="btn btn-secondary" disabled={formSubmitting}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={formSubmitting}>
                  {formSubmitting
                    ? 'Saving...'
                    : modalMode === 'create'
                    ? 'Create Expo'
                    : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW DETAILS MODAL */}
      {modalMode === 'details' && selectedExpo && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: '1rem',
          }}
        >
          <div
            className="card"
            style={{ width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}
          >
            <div className="card-header">
              <h3 className="card-title">Expo Details</h3>
              <button onClick={closeModal} className="btn btn-secondary btn-sm">
                ✕
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                  <h4 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{selectedExpo.title}</h4>
                  {getStatusBadge(selectedExpo.status)}
                </div>
                <div style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem' }}>
                  {selectedExpo.theme}
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Description
                </label>
                <p style={{ marginTop: '0.25rem', lineHeight: 1.6 }}>{selectedExpo.description}</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                    Venue & Location
                  </label>
                  <p style={{ marginTop: '0.25rem' }}>
                    <strong>{selectedExpo.location?.venue}</strong>
                    {selectedExpo.location?.address && <><br />{selectedExpo.location.address}</>}
                    <br />
                    {selectedExpo.location?.city}
                  </p>
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                    Date & Time
                  </label>
                  <p style={{ marginTop: '0.25rem', fontSize: '0.9rem' }}>
                    <strong>Start:</strong> {selectedExpo.date?.start ? new Date(selectedExpo.date.start).toLocaleString() : 'N/A'}
                    <br />
                    <strong>End:</strong> {selectedExpo.date?.end ? new Date(selectedExpo.date.end).toLocaleString() : 'N/A'}
                  </p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                    Total Booths
                  </label>
                  <p style={{ marginTop: '0.25rem', fontSize: '1.1rem', fontWeight: 700 }}>
                    {selectedExpo.totalBooths ?? 0}
                  </p>
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                    Created By
                  </label>
                  <p style={{ marginTop: '0.25rem' }}>
                    {selectedExpo.createdBy?.name || 'Administrator'} ({selectedExpo.createdBy?.email || 'N/A'})
                  </p>
                </div>
              </div>

              {selectedExpo.image && (
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                    Banner Image
                  </label>
                  <div style={{ marginTop: '0.5rem' }}>
                    <img
                      src={selectedExpo.image}
                      alt={selectedExpo.title}
                      style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: 'var(--radius-md)', objectFit: 'cover' }}
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  </div>
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '0.75rem',
                  borderTop: '1px solid var(--border-color)',
                  paddingTop: '1rem',
                }}
              >
                <button
                  type="button"
                  onClick={() => handleOpenEdit(selectedExpo)}
                  className="btn btn-secondary"
                >
                  ✏️ Edit This Expo
                </button>
                <button type="button" onClick={closeModal} className="btn btn-primary">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {modalMode === 'delete' && selectedExpo && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: '1rem',
          }}
        >
          <div className="card" style={{ width: '100%', maxWidth: '480px' }}>
            <div className="card-header">
              <h3 className="card-title" style={{ color: 'var(--danger)' }}>
                ⚠️ Confirm Expo Deletion
              </h3>
              <button onClick={closeModal} className="btn btn-secondary btn-sm" disabled={formSubmitting}>
                ✕
              </button>
            </div>
            <div style={{ padding: '0.5rem 0 1.5rem' }}>
              <p style={{ marginBottom: '1rem', lineHeight: 1.5 }}>
                Are you sure you want to permanently delete <strong>"{selectedExpo.title}"</strong>?
              </p>
              <div
                style={{
                  backgroundColor: 'var(--danger-light)',
                  color: 'var(--danger)',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.85rem',
                }}
              >
                <strong>Warning:</strong> This will also permanently remove all booths, keynote sessions, attendee registrations, and feedback associated with this expo.
              </div>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '1rem',
                borderTop: '1px solid var(--border-color)',
                paddingTop: '1rem',
              }}
            >
              <button type="button" onClick={closeModal} className="btn btn-secondary" disabled={formSubmitting}>
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="btn btn-danger"
                disabled={formSubmitting}
              >
                {formSubmitting ? 'Deleting...' : 'Yes, Delete Expo'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminExpos;
