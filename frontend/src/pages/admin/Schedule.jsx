import React, { useState, useEffect } from 'react';
import { Plus, Clock, MapPin, Users, Mic2, Trash2, Edit2, CalendarDays, X, Save, Loader2 } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

const TRACK_COLORS = {
  Automation: 'var(--primary-text)', 'Clean Energy': 'var(--success-text)', Healthcare: '#0891B2',
  Cybersecurity: 'var(--danger-text)', Keynote: 'var(--primary-text)', Sustainability: 'var(--success-text)',
  General: 'var(--text-muted)',
};

const getTrackColor = (topic) => TRACK_COLORS[topic] || 'var(--text-muted)';

const AdminSchedule = () => {
  const { showToast } = useToast();
  const [expos, setExpos] = useState([]);
  const [selectedExpo, setSelectedExpo] = useState('');
  const [sessions, setSessions] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loadingSessions, setLoadingSessions] = useState(false);

  const emptyForm = { title: '', topic: '', speakerName: '', speakerDesignation: '', speakerOrganization: '', location: '', startTime: '', endTime: '', capacity: 100 };
  const [formData, setFormData] = useState(emptyForm);
  
  // Nayi state edit karne ke liye
  const [editingSessionId, setEditingSessionId] = useState(null);

  const fetchSessions = async (expoId) => {
    if (!expoId) return;
    try {
      setLoadingSessions(true);
      const res = await api.get(`/sessions/expo/${expoId}`);
      if (res.data?.sessions) {
        setSessions(res.data.sessions);
      }
    } catch (err) {
      console.error("Error fetching sessions:", err);
      setSessions([]);
    } finally {
      setLoadingSessions(false);
    }
  };

  useEffect(() => {
    const fetchExpos = async () => {
      try {
        const res = await api.get('/expos');
        if (res.data?.expos?.length > 0) {
          setExpos(res.data.expos);
          setSelectedExpo(res.data.expos[0]._id);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchExpos();
  }, []);

  useEffect(() => {
    if (selectedExpo) {
      fetchSessions(selectedExpo);
    }
  }, [selectedExpo]);

  // Modal kholne ka function (Add ya Edit ke liye)
  const handleOpenModal = (session = null) => {
    if (session) {
      // Agar session pass hua hai matlab Edit mode hai
      setEditingSessionId(session._id);
      
      // Date formats ko datetime-local input ke mutabiq adjust karna (agar ISO format mein ho)
      const formatDateTimeLocal = (d) => d ? new Date(d).toISOString().slice(0, 16) : '';

      setFormData({
        title: session.title || '',
        topic: session.topic || '',
        speakerName: session.speaker?.name || '',
        speakerDesignation: session.speaker?.designation || '',
        speakerOrganization: session.speaker?.organization || '',
        location: session.location || '',
        startTime: formatDateTimeLocal(session.startTime),
        endTime: formatDateTimeLocal(session.endTime),
        capacity: session.capacity || 100,
      });
    } else {
      // Agar session pass nahi hua matlab Add mode hai
      setEditingSessionId(null);
      setFormData(emptyForm);
    }
    setShowModal(true);
  };

  const handleAddOrUpdateSession = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        expo: selectedExpo,
        title: formData.title,
        topic: formData.topic,
        speaker: { name: formData.speakerName, designation: formData.speakerDesignation, organization: formData.speakerOrganization },
        location: formData.location,
        startTime: formData.startTime,
        endTime: formData.endTime,
        capacity: Number(formData.capacity),
      };

      if (editingSessionId) {
        // Edit / Update API call
        await api.put(`/sessions/${editingSessionId}`, payload);
        showToast('Session updated successfully!', 'success');
      } else {
        // Create / Add API call
        await api.post('/sessions', payload);
        showToast('Session scheduled successfully!', 'success');
      }

      fetchSessions(selectedExpo);
      setShowModal(false);
      setFormData(emptyForm);
      setEditingSessionId(null);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save session', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/sessions/${id}`);
      setSessions((prev) => prev.filter((s) => s._id !== id));
      showToast('Session removed', 'info');
    } catch (err) { 
      showToast(err.response?.data?.message || 'Unable to delete this session.', 'error'); 
    }
  };

  const formatTime = (d) => d ? new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'TBA';
  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : '';

  const getCapPct = (s) => s.registeredAttendees?.length && s.capacity > 0
    ? Math.min(100, Math.round((s.registeredAttendees.length / s.capacity) * 100)) : 0;

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem' }}>Schedule & Agenda Builder</h2>
          <p style={{ color: 'var(--text-muted)' }}>Manage keynote speakers, stages, workshops, and attendee limits.</p>
        </div>
        <button onClick={() => handleOpenModal()} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Plus size={15} /> Schedule Session
        </button>
      </div>

      {/* Expo Selector */}
      <div className="card" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <label style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Select Expo:</label>
        <select className="form-select" style={{ maxWidth: '340px' }} value={selectedExpo} onChange={(e) => setSelectedExpo(e.target.value)}>
          {expos.map((expo) => <option key={expo._id} value={expo._id}>{expo.title}</option>)}
        </select>
        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{sessions.length} session{sessions.length !== 1 ? 's' : ''} scheduled</span>
      </div>

      {/* Sessions List */}
      {loadingSessions ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
          <Loader2 size={32} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 0.75rem' }} />
          <p>Loading sessions...</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {sessions.map((session) => {
            const color = getTrackColor(session.topic);
            const pct = getCapPct(session);
            return (
              <div key={session._id} className="card" style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start', borderLeft: `4px solid ${color}` }}>
                {/* Time */}
                <div style={{ minWidth: '90px', textAlign: 'center', flexShrink: 0 }}>
                  {session.startTime && (
                    <>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.15rem' }}>{formatDate(session.startTime)}</div>
                      <div style={{ fontSize: '0.95rem', fontWeight: 700, color }}>{formatTime(session.startTime)}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>→ {formatTime(session.endTime)}</div>
                    </>
                  )}
                </div>

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
                    {session.topic && (
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: '999px', backgroundColor: `color-mix(in srgb, ${color} 15%, transparent)`, color }}>
                        {session.topic}
                      </span>
                    )}
                  </div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.4rem', lineHeight: 1.3 }}>{session.title}</h3>

                  {session.speaker?.name && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <div style={{ width: 22, height: 22, borderRadius: '50%', backgroundColor: color, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '0.6rem', fontWeight: 700, flexShrink: 0 }}>
                        {session.speaker.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}
                      </div>
                      <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        <strong style={{ color: 'var(--text-main)' }}>{session.speaker.name}</strong>
                        {session.speaker.designation && ` · ${session.speaker.designation}`}
                        {session.speaker.organization && `, ${session.speaker.organization}`}
                      </span>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                    {session.location && <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><MapPin size={12} /> {session.location}</span>}
                  </div>

                  {/* Capacity bar */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Users size={12} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                    <div style={{ flex: 1, height: '4px', backgroundColor: 'var(--surface-3)', borderRadius: '999px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, backgroundColor: pct > 85 ? 'var(--danger-text)' : color, borderRadius: '999px', transition: 'width 0.4s' }} />
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {session.registeredAttendees?.length || 0} / {session.capacity}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', flexShrink: 0 }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                    onClick={() => handleOpenModal(session)}
                  >
                    <Edit2 size={13} /> Edit
                  </button>
                  <button
                    className="btn btn-secondary btn-sm"
                    style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--danger-text)', borderColor: '#ef444430' }}
                    onClick={() => handleDelete(session._id)}
                  >
                    <Trash2 size={13} /> Remove
                  </button>
                </div>
              </div>
            );
          })}

          {sessions.length === 0 && (
            <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
              <CalendarDays size={48} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
              <h3 style={{ fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-main)' }}>No sessions scheduled</h3>
              <p>Click "Schedule Session" to add your first keynote or workshop.</p>
              <button onClick={() => handleOpenModal()} className="btn btn-primary" style={{ marginTop: '1rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <Plus size={14} /> Schedule Session
              </button>
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Session Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div className="card" style={{ width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="card-header">
              <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CalendarDays size={18} style={{ color: 'var(--primary)' }} /> 
                {editingSessionId ? 'Edit Session' : 'Schedule New Session'}
              </h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={18} /></button>
            </div>

            <form onSubmit={handleAddOrUpdateSession}>
              <div style={{ marginBottom: '0.75rem', fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Session Details</div>

              <div className="form-group">
                <label className="form-label">Session Title <span style={{ color: 'var(--danger-text)' }}>*</span></label>
                <input type="text" className="form-input" required placeholder="e.g. AI in Industrial Automation" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Track / Topic</label>
                  <input type="text" className="form-input" placeholder="e.g. Robotics" value={formData.topic} onChange={(e) => setFormData({ ...formData, topic: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><MapPin size={13} /> Location / Stage <span style={{ color: 'var(--danger-text)' }}>*</span></label>
                  <input type="text" className="form-input" required placeholder="e.g. Main Hall" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} />
                </div>
              </div>

              <div style={{ margin: '0.75rem 0', fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Speaker Information</div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Mic2 size={13} /> Speaker Name</label>
                  <input type="text" className="form-input" placeholder="e.g. Dr. Jane Smith" value={formData.speakerName} onChange={(e) => setFormData({ ...formData, speakerName: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Organization</label>
                  <input type="text" className="form-input" placeholder="e.g. Global Tech Inc." value={formData.speakerOrganization} onChange={(e) => setFormData({ ...formData, speakerOrganization: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Speaker Title / Designation</label>
                <input type="text" className="form-input" placeholder="e.g. Chief Scientist" value={formData.speakerDesignation} onChange={(e) => setFormData({ ...formData, speakerDesignation: e.target.value })} />
              </div>

              <div style={{ margin: '0.75rem 0', fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Timing & Capacity</div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Clock size={13} /> Start Time <span style={{ color: 'var(--danger-text)' }}>*</span></label>
                  <input type="datetime-local" className="form-input" required value={formData.startTime} onChange={(e) => setFormData({ ...formData, startTime: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Clock size={13} /> End Time <span style={{ color: 'var(--danger-text)' }}>*</span></label>
                  <input type="datetime-local" className="form-input" required value={formData.endTime} onChange={(e) => setFormData({ ...formData, endTime: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Users size={13} /> Capacity Limit</label>
                <input type="number" className="form-input" min={1} value={formData.capacity} onChange={(e) => setFormData({ ...formData, capacity: e.target.value })} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Save size={14} /> {editingSessionId ? 'Update Session' : 'Save Session'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSchedule;