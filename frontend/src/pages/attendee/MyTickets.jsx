import React, { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, Download, Calendar, MapPin, Loader2, Compass } from 'lucide-react';
import api from '../../services/api';
import usePolling from '../../hooks/usePolling';
import { useAuth } from '../../context/AuthContext';
import { generateTicketPDF, fmtDate } from '../../utils/pdf';

const MyTickets = () => {
  const { user } = useAuth();
  const [busy, setBusy] = useState('');

  const load = useCallback(async () => (await api.get('/event-registrations/my')).data?.registrations || [], []);
  const { data: tickets, error } = usePolling(load, 30000);

  const download = async (t) => {
    setBusy(t._id);
    try {
      let expo = t.expo;
      try {
        const full = await api.get(`/expos/${t.expo._id}`);
        expo = full.data?.expo || expo;
      } catch {
        /* use limited expo data */
      }
      await generateTicketPDF({
        expo,
        ticketNumber: t.ticketNumber,
        attendee: { name: user?.name, email: user?.email },
        registeredAt: t.createdAt,
      });
    } finally {
      setBusy('');
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '1.75rem' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem' }}>My Tickets</h2>
        <p style={{ color: 'var(--text-muted)', margin: 0 }}>Jin expos me tum ne register kiya hai, unke passes yahan hain. PDF dobara download kar sakte ho.</p>
      </div>

      {error ? (
        <div className="card" style={{ color: 'var(--danger-text)' }}>Tickets load nahi ho sake.</div>
      ) : tickets === null ? (
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
          <Loader2 size={28} style={{ animation: 'spin 1s linear infinite' }} />
        </div>
      ) : tickets.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <Ticket size={40} style={{ opacity: 0.3, margin: '0 auto 1rem' }} />
          <p style={{ color: 'var(--text-muted)' }}>Abhi tak kisi expo me register nahi kiya.</p>
          <Link to="/attendee/expos" className="btn btn-primary" style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
            <Compass size={15} /> Explore expos
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
          {tickets.map((t) => (
            <div key={t._id} className="card" style={{ borderLeft: '4px solid var(--primary)' }}>
              <div style={{ fontSize: 11, letterSpacing: '0.12em', color: 'var(--text-faint)', fontWeight: 700 }}>ADMIT ONE</div>
              <h3 style={{ margin: '6px 0 10px', fontSize: '1.1rem' }}>{t.expo?.title}</h3>
              <div style={{ display: 'grid', gap: 6, fontSize: 13, color: 'var(--text-muted)', marginBottom: 14 }}>
                <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}><Calendar size={13} /> {fmtDate(t.expo?.date?.start)}</span>
                <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <MapPin size={13} /> {[t.expo?.location?.venue, t.expo?.location?.city].filter(Boolean).join(', ') || 'TBA'}
                </span>
              </div>
              <div style={{ fontFamily: 'ui-monospace, Menlo, monospace', color: 'var(--primary-text)', fontWeight: 700, marginBottom: 14 }}>{t.ticketNumber}</div>
              <button className="btn btn-primary btn-sm" disabled={busy === t._id} onClick={() => download(t)} style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                <Download size={14} /> {busy === t._id ? 'Preparing...' : 'Download ticket PDF'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyTickets;
