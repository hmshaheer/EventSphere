import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Store, Building2, Calendar, Layers, CheckCircle2, Clock } from 'lucide-react';

const AttendeeFloorPlan = () => {
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState('');
  const [booths, setBooths] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await api.get('/expos');
        if (res.data) {
          const evList = Array.isArray(res.data) ? res.data : res.data.events || res.data.expos || [];
          setEvents(evList);
        }
      } catch (err) {
        console.error('Failed to fetch events');
      }
    };
    fetchEvents();
  }, []);

  const fetchBooths = async () => {
    try {
      setLoading(true);
      const url = selectedEvent ? `/attendee/booths?eventId=${selectedEvent}` : '/attendee/booths';
      const res = await api.get(url);
      if (res.data?.booths) {
        setBooths(res.data.booths);
      }
    } catch (err) {
      console.error('Failed to fetch attendee booths', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooths();
  }, [selectedEvent]);

  // Statistics Count
  const assignedCount = booths.filter(b => b.status === 'assigned').length;
  const availableCount = booths.length - assignedCount;

  return (
    <div style={{ maxWidth: '1050px', margin: '0 auto', paddingBottom: '4rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '1.25rem' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.025em', margin: '0 0 6px 0' }}>Exhibition Floor Plan Directory</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', margin: 0 }}>Explore event booths and participating companies in real time.</p>
        </div>

        
      </div>

      {/* Summary Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', padding: '1.25rem', borderRadius: '14px', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: 'var(--primary-soft)', padding: '10px', borderRadius: '10px', color: 'var(--primary-text)' }}>
            <Store size={22} />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Total Booths</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text)' }}>{booths.length}</div>
          </div>
        </div>

        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', padding: '1.25rem', borderRadius: '14px', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: 'var(--success-soft)', padding: '10px', borderRadius: '10px', color: 'var(--success-text)' }}>
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Assigned Booths</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--success-text)' }}>{assignedCount}</div>
          </div>
        </div>

        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', padding: '1.25rem', borderRadius: '14px', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: 'var(--surface-2)', padding: '10px', borderRadius: '10px', color: 'var(--text-muted)' }}>
            <Clock size={22} />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Available Booths</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-soft)' }}>{availableCount}</div>
          </div>
        </div>
      </div>

      {/* Booth Grid Cards */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)', fontWeight: 500 }}>
          Loading floor plan directory...
        </div>
      ) : booths.length === 0 ? (
        <div style={{ backgroundColor: 'var(--surface)', padding: '3rem', borderRadius: '16px', border: '1px solid var(--border)', textAlign: 'center', color: 'var(--text-muted)' }}>
          No booths found for the selected event.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: '1.25rem' }}>
          {booths.map((booth) => {
            const isAssigned = booth.status === 'assigned' && booth.assignedTo;
            const companyName = isAssigned ? (booth.assignedTo.companyName || booth.assignedTo.name || 'Exhibiting Company') : null;

            return (
              <div key={booth._id} style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', padding: '1.25rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text)' }}>Booth {booth.boothNumber}</span>
                    <span style={{ 
                      fontSize: '0.7rem', padding: '3px 10px', borderRadius: '20px', fontWeight: 700, textTransform: 'uppercase',
                      backgroundColor: isAssigned ? 'var(--success-soft)' : 'var(--border)',
                      color: isAssigned ? 'var(--success-text)' : 'var(--text-soft)'
                    }}>
                      {isAssigned ? 'Assigned' : 'Available'}
                    </span>
                  </div>

                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Layers size={14} /> {booth.size}</span>
                    {booth.event && <span style={{ fontWeight: 600, color: 'var(--primary-text)' }}>{booth.event.title || booth.event.name}</span>}
                  </div>
                </div>

                {/* Company Status Display */}
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '10px', marginTop: '6px' }}>
                  {isAssigned ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success-text)', fontWeight: 700, fontSize: '0.9rem' }}>
                      <Building2 size={16} /> {companyName}
                    </div>
                  ) : (
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-faint)', fontStyle: 'italic' }}>
                      Open for exhibition booking
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};

export default AttendeeFloorPlan;