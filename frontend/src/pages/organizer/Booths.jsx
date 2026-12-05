import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Store, Building2, Calendar, Layers, CheckCircle2, Clock, Eye } from 'lucide-react';

const OrganizerBooths = () => {
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState('');
  const [booths, setBooths] = useState([]);
  const [loading, setLoading] = useState(true);

  // 1. Fetch Events List for Dropdown Filter
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await api.get('/events');
        if (res.data) {
          const evList = Array.isArray(res.data) ? res.data : res.data.events || [];
          setEvents(evList);
        }
      } catch (err) {
        console.error('Events load nahi ho sakay:', err);
      }
    };
    fetchEvents();
  }, []);

  // 2. Fetch Booths Data (Event Filter के साथ)
  const fetchBooths = async () => {
    try {
      setLoading(true);
      const url = selectedEvent ? `/attendee/booths?eventId=${selectedEvent}` : '/attendee/booths';
      const res = await api.get(url);
      if (res.data?.booths) {
        setBooths(res.data.booths);
      }
    } catch (err) {
      console.error('Booths fetch karne mein error aaya:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooths();
  }, [selectedEvent]);

  // Real-time Statistics Count
  const assignedCount = booths.filter((b) => b.status === 'assigned').length;
  const availableCount = booths.length - assignedCount;

  return (
    <div style={{ maxWidth: '1050px', margin: '0 auto', paddingBottom: '4rem', display: 'flex', flexDirection: 'column', gap: '2rem', fontFamily: 'Inter, sans-serif' }}>
      
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '1.25rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.025em', margin: 0 }}>
              Event Floor Plan Overview
            </h2>
            <span style={{ backgroundColor: '#eff6ff', color: '#2563eb', fontSize: '0.75rem', fontWeight: 700, padding: '3px 10px', borderRadius: '12px', border: '1px solid #dbeafe', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <Eye size={13} /> Read-Only View
            </span>
          </div>
          <p style={{ color: '#64748b', fontSize: '0.95rem', margin: 0 }}>
            Monitor booth allocations, availability, and exhibiting companies per event in real-time.
          </p>
        </div>

       
      </div>

      {/* Real Summary Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
        <div style={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', padding: '1.25rem', borderRadius: '14px', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: '#eff6ff', padding: '10px', borderRadius: '10px', color: '#2563eb' }}>
            <Store size={22} />
          </div>
          <div>
            <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>Total Booths</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a' }}>{booths.length}</div>
          </div>
        </div>

        <div style={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', padding: '1.25rem', borderRadius: '14px', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: '#f0fdf4', padding: '10px', borderRadius: '10px', color: '#16a34a' }}>
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>Assigned Booths</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#16a34a' }}>{assignedCount}</div>
          </div>
        </div>

        <div style={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', padding: '1.25rem', borderRadius: '14px', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: '#f8fafc', padding: '10px', borderRadius: '10px', color: '#64748b' }}>
            <Clock size={22} />
          </div>
          <div>
            <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>Available Booths</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#475569' }}>{availableCount}</div>
          </div>
        </div>
      </div>

      {/* Booth Grid Cards */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b', fontWeight: 500 }}>
          Loading exhibition floor plan...
        </div>
      ) : booths.length === 0 ? (
        <div style={{ backgroundColor: '#fff', padding: '3rem', borderRadius: '16px', border: '1px solid #e2e8f0', textAlign: 'center', color: '#64748b' }}>
          Selected event ke liye koi booths nahi miley.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: '1.25rem' }}>
          {booths.map((booth) => {
            const isAssigned = booth.status === 'assigned' && booth.assignedTo;
            const companyName = isAssigned
              ? booth.assignedTo.companyName || booth.assignedTo.name || 'Exhibiting Company'
              : null;

            return (
              <div
                key={booth._id}
                style={{
                  backgroundColor: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '16px',
                  padding: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justify: 'space-between',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>
                      Booth {booth.boothNumber}
                    </span>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        padding: '3px 10px',
                        borderRadius: '20px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        backgroundColor: isAssigned ? '#dcfce7' : '#f1f5f9',
                        color: isAssigned ? '#15803d' : '#475569',
                      }}
                    >
                      {isAssigned ? 'Assigned' : 'Available'}
                    </span>
                  </div>

                  <div style={{ fontSize: '0.85rem', color: '#64748b', display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Layers size={14} /> Size: {booth.size}
                    </span>
                    {booth.event && (
                      <span style={{ fontWeight: 600, color: '#2563eb' }}>
                        {booth.event.title || booth.event.name}
                      </span>
                    )}
                  </div>
                </div>

                {/* Company Status Display */}
                <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '10px', marginTop: '6px' }}>
                  {isAssigned ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#15803d', fontWeight: 700, fontSize: '0.9rem' }}>
                      <Building2 size={16} /> {companyName}
                    </div>
                  ) : (
                    <div style={{ fontSize: '0.85rem', color: '#94a3b8', fontStyle: 'italic' }}>
                      Vacant / Open space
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

export default OrganizerBooths;