import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Calendar, Clock, MapPin, User } from 'lucide-react';

const fmtDT = (v) => {
  if (!v) return '';
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? String(v) : d.toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
};
const fmtT = (v) => {
  if (!v) return '';
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? String(v) : d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
};

const AttendeeSchedule = () => {
  const { showToast } = useToast();
  const [expos, setExpos] = useState([]);
  const [selectedExpo, setSelectedExpo] = useState('');
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch all expos for selection
  const fetchExpos = async () => {
    try {
      const res = await api.get('/expos');
      const expoList = res.data?.expos || res.data || [];
      setExpos(expoList);
      if (expoList.length > 0) setSelectedExpo(expoList[0]._id);
    } catch (err) {
      showToast('Failed to load expos list', 'error');
    }
  };

  useEffect(() => {
    fetchExpos();
  }, []);

  // Fetch sessions for the selected expo
  const fetchSessions = async () => {
    if (!selectedExpo) return;
    setLoading(true);
    try {
      const res = await api.get(`/sessions/expo/${selectedExpo}`);
      const sessionList = res.data?.sessions || res.data || [];
      setSessions(sessionList);
    } catch (err) {
      setSessions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, [selectedExpo]);

  // Helper function to safely render speaker details (handles Object or String)
  const renderSpeakerName = (speaker) => {
    if (!speaker) return 'TBA';
    if (typeof speaker === 'object') {
      return `${speaker.name || 'TBA'}${speaker.designation ? ` (${speaker.designation})` : ''}`;
    }
    return speaker;
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', paddingBottom: '3rem' }}>
      
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text)', margin: 0 }}>
          Event Sessions & Timetable
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '0.25rem' }}>
          Select an expo event to view its scheduled talks, keynotes, and panel sessions.
        </p>
      </div>

      {/* Select Expo Dropdown */}
      <div style={{ marginBottom: '2rem', display: 'flex', flexWrap: 'wrap', gap: '0.6rem 1rem', alignItems: 'center', backgroundColor: 'var(--surface)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border)' }}>
        <label style={{ fontWeight: 600, color: 'var(--text)', whiteSpace: 'nowrap' }}>Choose Event:</label>
        <select
          value={selectedExpo}
          onChange={(e) => setSelectedExpo(e.target.value)}
          style={{ flex: '1 1 220px', minWidth: 0, padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border-strong)', fontSize: '0.95rem' }}
        >
          {expos.map((expo) => (
            <option key={expo._id} value={expo._id}>{expo.title || expo.name}</option>
          ))}
        </select>
      </div>

      {/* Sessions List */}
      {loading ? (
        <div className="card text-center" style={{ padding: '3rem' }}>Loading event sessions...</div>
      ) : sessions.length === 0 ? (
        <div className="card text-center" style={{ padding: '4rem', backgroundColor: 'var(--surface)', borderRadius: '12px', border: '1px solid var(--border)' }}>
          <Calendar size={40} style={{ color: 'var(--text-faint)', marginBottom: '10px' }} />
          <h3 style={{ margin: '0 0 4px 0', color: 'var(--text)' }}>No Sessions Scheduled</h3>
          <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.9rem' }}>There are no sessions published for this specific event yet.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {sessions.map((session) => (
            <div
              key={session._id}
              style={{
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: '12px',
                padding: '1.5rem',
                boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: 'var(--text)' }}>
                  {session.title}
                </h3>
                <span style={{ backgroundColor: 'var(--primary-soft)', color: 'var(--primary-text)', padding: '4px 12px', borderRadius: '6px', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Clock size={14} /> {session.time || `${fmtDT(session.startTime)} - ${fmtT(session.endTime)}`}
                </span>
              </div>

              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', margin: 0, lineHeight: '1.5' }}>
                {session.description}
              </p>

              <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', paddingTop: '8px', borderTop: '1px solid var(--border)', fontSize: '0.85rem', color: 'var(--text-soft)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <User size={15} color="var(--primary-text)" /> <b>Speaker:</b> {renderSpeakerName(session.speaker)}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <MapPin size={15} color="var(--primary-text)" /> <b>Location / Hall:</b> {session.location || session.hall || 'Main Stage'}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default AttendeeSchedule;