import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Save, CheckCircle, Clock } from 'lucide-react';

const ExhibitorProfile = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [hasCompany, setHasCompany] = useState(false);
  const [formData, setFormData] = useState({
    companyName: '',
    description: '',
    category: '',
    contactEmail: '',
    website: '',
    status: 'pending',
  });

  const fetchCompanyProfile = async () => {
    try {
      const res = await api.get('/companies/my-company');
      if (res.data?.company) {
        setFormData(res.data.company);
        setHasCompany(true);
      }
    } catch (err) {
      // Profile not created yet
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanyProfile();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (hasCompany) {
        await api.put('/companies/my-company', formData);
        showToast('Company profile updated successfully!', 'success');
      } else {
        const res = await api.post('/companies/register', formData);
        showToast('Company profile submitted for moderation!', 'success');
        setHasCompany(true);
        if (res.data?.company) setFormData(res.data.company);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save company profile', 'error');
    }
  };

  if (loading) return <div className="card text-center" style={{ padding: '3rem' }}>Loading company profile...</div>;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', paddingBottom: '3rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text)', margin: 0 }}>
          Company Profile Management
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '0.25rem' }}>
          {hasCompany ? 'Manage and update your registered company details.' : 'Register your company profile to participate in expos and receive booth allocations.'}
        </p>
      </div>

      {hasCompany && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '1rem 1.25rem',
          borderRadius: '10px',
          marginBottom: '1.5rem',
          backgroundColor: formData.status === 'approved' ? 'var(--success-soft)' : 'var(--warning-soft)',
          color: formData.status === 'approved' ? 'var(--success-text)' : 'var(--warning-text)',
          border: '1px solid',
          borderColor: formData.status === 'approved' ? 'rgba(52, 211, 153, 0.35)' : 'rgba(251, 191, 36, 0.35)'
        }}>
          {formData.status === 'approved' ? <CheckCircle size={20} /> : <Clock size={20} />}
          <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>
            Moderation Status: {formData.status === 'approved' ? 'Verified & Approved' : 'Pending Admin Verification'}
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '2rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
        <div style={{ marginBottom: '1.25rem' }}>
          <label style={{ display: 'block', fontWeight: 600, color: 'var(--text)', marginBottom: '0.5rem' }}>Company Name *</label>
          <input
            type="text"
            name="companyName"
            value={formData.companyName}
            onChange={handleChange}
            required
            placeholder="e.g. Lab 22 Tech Solutions"
            style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border-strong)', fontSize: '0.95rem' }}
          />
        </div>

        <div style={{ marginBottom: '1.25rem' }}>
          <label style={{ display: 'block', fontWeight: 600, color: 'var(--text)', marginBottom: '0.5rem' }}>Category / Industry *</label>
          <input
            type="text"
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
            placeholder="e.g. Software Development, Robotics, FinTech"
            style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border-strong)', fontSize: '0.95rem' }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
          <div>
            <label style={{ display: 'block', fontWeight: 600, color: 'var(--text)', marginBottom: '0.5rem' }}>Contact Email *</label>
            <input
              type="email"
              name="contactEmail"
              value={formData.contactEmail}
              onChange={handleChange}
              required
              placeholder="contact@company.com"
              style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border-strong)', fontSize: '0.95rem' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 600, color: 'var(--text)', marginBottom: '0.5rem' }}>Website URL</label>
            <input
              type="url"
              name="website"
              value={formData.website}
              onChange={handleChange}
              placeholder="https://company.com"
              style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border-strong)', fontSize: '0.95rem' }}
            />
          </div>
        </div>

        <div style={{ marginBottom: '1.75rem' }}>
          <label style={{ display: 'block', fontWeight: 600, color: 'var(--text)', marginBottom: '0.5rem' }}>Company Description *</label>
          <textarea
            name="description"
            rows="4"
            value={formData.description}
            onChange={handleChange}
            required
            placeholder="Provide a short overview of your products and services..."
            style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border-strong)', fontSize: '0.95rem' }}
          ></textarea>
        </div>

        <button type="submit" className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', fontWeight: 600 }}>
          <Save size={18} /> {hasCompany ? 'Save Changes' : 'Register Profile'}
        </button>
      </form>
    </div>
  );
};

export default ExhibitorProfile;