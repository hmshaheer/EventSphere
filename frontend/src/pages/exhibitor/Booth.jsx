import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { CheckCircle, Send, Store, AlertCircle, Layers, DollarSign, Calendar } from 'lucide-react';

const ExhibitorBooth = () => {
  const { showToast } = useToast();
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState('');
  const [availableBooths, setAvailableBooths] = useState([]);
  const [myAssignedBooths, setMyAssignedBooths] = useState([]);
  const [loading, setLoading] = useState(true);
  const [companyId, setCompanyId] = useState(null);

  useEffect(() => {
    const getUserIdFromToken = () => {
      try {
        const userInfo = localStorage.getItem('userInfo') || localStorage.getItem('user');
        if (userInfo) {
          const parsed = JSON.parse(userInfo);
          if (parsed._id || parsed.id) return parsed._id || parsed.id;
        }

        const token = localStorage.getItem('token');
        if (!token) return null;

        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
          atob(base64)
            .split('')
            .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
            .join('')
        );

        const decoded = JSON.parse(jsonPayload);
        return decoded.id || decoded._id || decoded.userId;
      } catch (e) {
        return null;
      }
    };

    setCompanyId(getUserIdFromToken());

    const fetchEvents = async () => {
      try {
        const res = await api.get('/expos');
        if (res.data) {
          const evList = Array.isArray(res.data) ? res.data : res.data.events || res.data.expos || [];
          setEvents(evList);
        }
      } catch (err) {
        console.error('Failed to fetch events', err);
      }
    };

    fetchEvents();
  }, []);

  const fetchBooths = async () => {
    try {
      let params = [];
      if (companyId) params.push(`companyId=${companyId}`);
      if (selectedEvent) params.push(`eventId=${selectedEvent}`);
      
      const queryString = params.length > 0 ? `?${params.join('&')}` : '';
      const res = await api.get(`/company/booths${queryString}`);
      
      if (res.data) {
        setAvailableBooths(res.data.availableBooths || []);
        setMyAssignedBooths(res.data.assignedBooths || []);
      }
    } catch (err) {
      showToast('Failed to load booth details', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (companyId !== undefined) {
      fetchBooths();
    }
  }, [companyId, selectedEvent]);

  const handleApply = async (boothId) => {
    if (!companyId) {
      showToast('Session ID not found. Please log out and log back in.', 'error');
      return;
    }

    try {
      const res = await api.post(`/company/booths/${boothId}/apply`, { companyId });
      showToast(res.data?.message || 'Applied for booth successfully!', 'success');
      fetchBooths();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to apply', 'error');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', color: 'var(--text-muted)', fontSize: '1rem', fontWeight: 500 }}>
        Loading exhibitor portal...
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1050px', margin: '0 auto', paddingBottom: '4rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '1.25rem' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.025em', margin: '0 0 6px 0' }}>Exhibitor Booth Portal</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', margin: 0 }}>Browse open spaces, filter by event, and apply for exhibition booths.</p>
        </div>

        {/* Event Filter Dropdown */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: 'var(--surface-2)', padding: '8px 14px', borderRadius: '12px', border: '1px solid var(--border-strong)' }}>
          <Calendar size={18} color="var(--primary-text)" />
          <select
            value={selectedEvent}
            onChange={(e) => setSelectedEvent(e.target.value)}
            style={{ border: 'none', backgroundColor: 'transparent', outline: 'none', fontWeight: 700, fontSize: '0.9rem', color: 'var(--text)', cursor: 'pointer' }}
          >
            <option value="">All Events</option>
            {events.map((ev) => (
              <option key={ev._id} value={ev._id}>
                {ev.title || ev.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!companyId && (
        <div style={{ backgroundColor: 'var(--danger-soft)', border: '1px solid var(--danger-border)', padding: '1rem 1.25rem', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '10px', color: '#991b1b' }}>
          <AlertCircle size={20} />
          <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>
            Warning: Company session ID could not be detected. Please re-login.
          </span>
        </div>
      )}

      {/* My Assigned Booths */}
      <div>
        <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text)', marginBottom: '1rem' }}>My Assigned Booths</h3>
        {myAssignedBooths.length === 0 ? (
          <div style={{ backgroundColor: 'var(--surface)', padding: '2rem', borderRadius: '16px', border: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '0.92rem', textAlign: 'center' }}>
            You don't have any booths assigned to you yet for this event filter.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {myAssignedBooths.map((booth) => (
              <div key={booth._id} style={{ backgroundColor: 'var(--success-soft)', border: '1px solid rgba(52, 211, 153, 0.35)', padding: '1.5rem', borderRadius: '16px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success-text)', fontWeight: 700, fontSize: '1.1rem' }}>
                    <CheckCircle size={20} /> Booth {booth.boothNumber} (Assigned)
                  </div>
                  {booth.event && (
                    <span style={{ backgroundColor: 'var(--success-soft)', color: 'var(--success-text)', padding: '4px 10px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 700 }}>
                      Event: {booth.event.title || booth.event.name}
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.9rem', color: 'var(--text-soft)', fontWeight: 500, marginTop: '8px' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Layers size={15} /> Size: <strong>{booth.size}</strong>
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <DollarSign size={15} /> Price: <strong>${booth.price}</strong>
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Available Booths for Application */}
      <div>
        <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text)', marginBottom: '1rem' }}>Available Booths for Application</h3>
        {availableBooths.length === 0 ? (
          <div style={{ backgroundColor: 'var(--surface)', padding: '2rem', borderRadius: '16px', border: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '0.92rem', textAlign: 'center' }}>
            No available booths for application at the moment.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {availableBooths.map((booth) => (
              <div key={booth._id} style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', padding: '1.5rem', borderRadius: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                    <Store size={18} color="var(--primary-text)" />
                    <h4 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text)', fontWeight: 700 }}>Booth {booth.boothNumber}</h4>
                    <span style={{ 
                      fontSize: '0.7rem', padding: '2px 8px', borderRadius: '12px', fontWeight: 700, textTransform: 'uppercase',
                      backgroundColor: booth.status === 'pending' ? 'var(--warning-soft)' : 'var(--border)',
                      color: booth.status === 'pending' ? 'var(--warning-text)' : 'var(--text-soft)'
                    }}>
                      {booth.status}
                    </span>
                    {booth.event && (
                      <span style={{ backgroundColor: 'var(--primary-soft)', color: 'var(--primary-text)', padding: '2px 8px', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 600 }}>
                        {booth.event.title || booth.event.name}
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.88rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <Layers size={15} /> Size: <strong style={{ color: 'var(--text)' }}>{booth.size}</strong>
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <DollarSign size={15} /> Price: <strong style={{ color: 'var(--text)' }}>${booth.price}</strong>
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => handleApply(booth._id)}
                  style={{ backgroundColor: 'var(--primary-solid)', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600, fontSize: '0.9rem', boxShadow: '0 2px 4px rgba(37, 99, 235, 0.2)' }}
                >
                  <Send size={16} /> Apply Now
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default ExhibitorBooth;