import React, { useCallback, useMemo, useState } from 'react';
import { Ticket, Search, Download, FileText, Trash2, Check, X, Users, Building2, RefreshCw, Loader2 } from 'lucide-react';
import api from '../../services/api';
import usePolling from '../../hooks/usePolling';
import { useToast } from '../../context/ToastContext';
import { generateReportPDF, generateTicketPDF, fmtDate } from '../../utils/pdf';

const selectStyle = {
  padding: '10px 14px',
  borderRadius: '8px',
  border: '1px solid var(--border-strong)',
  backgroundColor: 'var(--surface)',
  color: 'var(--text)',
  fontSize: '14px',
  cursor: 'pointer',
  minWidth: 220,
};

const th = { padding: '12px 16px', fontSize: '12px', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', color: 'var(--text-faint)', whiteSpace: 'nowrap' };
const td = { padding: '12px 16px', fontSize: '14px', borderTop: '1px solid var(--border)', verticalAlign: 'middle' };

const STATUS_BADGE = { pending: 'badge-warning', approved: 'badge-success', rejected: 'badge-danger' };

const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

const Registrations = () => {
  const { showToast } = useToast();
  const [tab, setTab] = useState('attendees'); // attendees | exhibitors
  const [expoId, setExpoId] = useState('all');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState('');

  const loadExpos = useCallback(async () => {
    const res = await api.get('/expos');
    return res.data?.expos || [];
  }, []);
  const { data: expos } = usePolling(loadExpos, 60000);

  const loadAttendees = useCallback(async () => {
    const res = await api.get('/event-registrations', { params: { expo: expoId } });
    return res.data?.registrations || [];
  }, [expoId]);
  const { data: attendees, error: attendeesError, reload: reloadAttendees } = usePolling(loadAttendees, 15000, `a-${expoId}`);

  const loadApplications = useCallback(async () => {
    const res = await api.get('/exhibitors/applications', { params: expoId === 'all' ? {} : { expo: expoId } });
    return res.data?.applications || [];
  }, [expoId]);
  const { data: applications, error: appsError, reload: reloadApplications } = usePolling(loadApplications, 15000, `p-${expoId}`);

  const selectedExpo = (expos || []).find((e) => e._id === expoId);
  const q = search.trim().toLowerCase();

  const attRows = useMemo(
    () =>
      (attendees || []).filter(
        (r) =>
          !q ||
          r.user?.name?.toLowerCase().includes(q) ||
          r.user?.email?.toLowerCase().includes(q) ||
          r.ticketNumber?.toLowerCase().includes(q) ||
          r.expo?.title?.toLowerCase().includes(q)
      ),
    [attendees, q]
  );

  const appRows = useMemo(
    () =>
      (applications || []).filter(
        (a) =>
          !q ||
          a.exhibitor?.companyName?.toLowerCase().includes(q) ||
          a.exhibitor?.contactEmail?.toLowerCase().includes(q) ||
          a.expo?.title?.toLowerCase().includes(q)
      ),
    [applications, q]
  );

  const scopeLabel = selectedExpo ? selectedExpo.title : 'All expos';

  /* ---------------- exports ---------------- */
  const exportCSV = () => {
    const lines =
      tab === 'attendees'
        ? [
            ['Expo', 'Attendee', 'Email', 'Phone', 'Ticket', 'Registered on'],
            ...attRows.map((r) => [r.expo?.title, r.user?.name, r.user?.email, r.user?.phone, r.ticketNumber || '', fmtDate(r.registeredAt)]),
          ]
        : [
            ['Expo', 'Company', 'Category', 'Contact email', 'Status', 'Applied on'],
            ...appRows.map((a) => [a.expo?.title, a.exhibitor?.companyName, a.exhibitor?.category, a.exhibitor?.contactEmail, a.status, fmtDate(a.createdAt)]),
          ];
    const blob = new Blob([lines.map((l) => l.map(csvCell).join(',')).join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `EventSphere-${tab}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportPDF = () => {
    const stamp = new Date().toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
    if (tab === 'attendees') {
      generateReportPDF({
        title: 'Attendee Registrations',
        subtitle: scopeLabel,
        meta: [`Generated ${stamp}`, `${attRows.length} registration${attRows.length === 1 ? '' : 's'}`],
        summary: [
          { label: 'Registrations', value: attRows.length },
          { label: 'Expos covered', value: new Set(attRows.map((r) => r.expo?._id)).size },
          { label: 'With ticket', value: attRows.filter((r) => r.ticketNumber).length },
        ],
        sections: [
          {
            heading: 'Registered attendees',
            empty: 'No attendee has registered yet.',
            columns: [
              { header: '#', w: 0.5, get: (_, i) => i + 1 },
              { header: 'Attendee', w: 2.2, get: (r) => r.user?.name },
              { header: 'Email', w: 3, get: (r) => r.user?.email },
              ...(selectedExpo ? [] : [{ header: 'Expo', w: 2.4, get: (r) => r.expo?.title }]),
              { header: 'Ticket', w: 1.7, get: (r) => r.ticketNumber || '-' },
              { header: 'Date', w: 1.7, get: (r) => fmtDate(r.registeredAt, { day: '2-digit', month: 'short', year: 'numeric' }) },
            ],
            rows: attRows,
          },
        ],
        filename: `EventSphere-Registrations-${(selectedExpo?.title || 'All-Expos').replace(/[^A-Za-z0-9]+/g, '_')}.pdf`,
      });
    } else {
      generateReportPDF({
        title: 'Exhibitor Applications',
        subtitle: scopeLabel,
        meta: [`Generated ${stamp}`, `${appRows.length} application${appRows.length === 1 ? '' : 's'}`],
        summary: [
          { label: 'Applications', value: appRows.length },
          { label: 'Approved', value: appRows.filter((a) => a.status === 'approved').length },
          { label: 'Pending', value: appRows.filter((a) => a.status === 'pending').length },
        ],
        sections: [
          {
            heading: 'Company applications',
            empty: 'No exhibitor has applied yet.',
            columns: [
              { header: '#', w: 0.5, get: (_, i) => i + 1 },
              { header: 'Company', w: 2.6, get: (a) => a.exhibitor?.companyName },
              { header: 'Email', w: 2.8, get: (a) => a.exhibitor?.contactEmail },
              ...(selectedExpo ? [] : [{ header: 'Expo', w: 2.4, get: (a) => a.expo?.title }]),
              { header: 'Status', w: 1.3, get: (a) => a.status },
            ],
            rows: appRows,
          },
        ],
        filename: `EventSphere-Applications-${(selectedExpo?.title || 'All-Expos').replace(/[^A-Za-z0-9]+/g, '_')}.pdf`,
      });
    }
  };

  /* ---------------- actions ---------------- */
  const downloadTicket = async (r) => {
    setBusyId(r._id);
    try {
      let expo = r.expo;
      try {
        const full = await api.get(`/expos/${r.expo._id}`);
        expo = full.data?.expo || expo;
      } catch {
        /* keep the limited expo data */
      }
      await generateTicketPDF({
        expo,
        ticketNumber: r.ticketNumber,
        attendee: { name: r.user?.name, email: r.user?.email },
        registeredAt: r.registeredAt,
      });
    } finally {
      setBusyId('');
    }
  };

  const removeRegistration = async (r) => {
    if (!window.confirm(`${r.user?.name} ki registration "${r.expo?.title}" se hata di jaye?`)) return;
    setBusyId(r._id);
    try {
      await api.delete(`/event-registrations/${r._id}`);
      showToast('Registration removed.', 'success');
      reloadAttendees();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not remove registration.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const review = async (a, status) => {
    setBusyId(a._id);
    try {
      await api.put(`/exhibitors/applications/${a._id}/review`, { status });
      showToast(`Application ${status}.`, 'success');
      reloadApplications();
    } catch (err) {
      showToast(err.response?.data?.message || 'Review failed.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const loading = tab === 'attendees' ? attendees === null && !attendeesError : applications === null && !appsError;
  const rowsCount = tab === 'attendees' ? attRows.length : appRows.length;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem' }}>Registrations</h2>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>
            Expo select karo aur dekho kis attendee ne register kiya aur kis company ne apply kiya. Data seedha MongoDB se aata hai.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button onClick={exportCSV} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <FileText size={15} /> CSV
          </button>
          <button onClick={exportPDF} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Download size={15} /> Export PDF
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        {[
          { id: 'attendees', label: 'Attendee registrations', icon: <Users size={15} />, count: attendees?.length },
          { id: 'exhibitors', label: 'Exhibitor applications', icon: <Building2 size={15} />, count: applications?.length },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '0.55rem 1.1rem', borderRadius: 999, cursor: 'pointer', fontWeight: 600, fontSize: '0.88rem',
              border: '1px solid', borderColor: tab === t.id ? 'var(--primary)' : 'var(--border-strong)',
              background: tab === t.id ? 'var(--primary)' : 'transparent', color: tab === t.id ? '#fff' : 'var(--text-soft)',
            }}
          >
            {t.icon} {t.label}
            {typeof t.count === 'number' && <span style={{ opacity: 0.8 }}>({t.count})</span>}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <select value={expoId} onChange={(e) => setExpoId(e.target.value)} style={selectStyle} aria-label="Select expo">
          <option value="all">All expos</option>
          {(expos || []).map((e) => (
            <option key={e._id} value={e._id}>
              {e.title}
            </option>
          ))}
        </select>
        <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 380 }}>
          <Search size={16} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-faint)' }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tab === 'attendees' ? 'Search name, email or ticket...' : 'Search company or email...'}
            style={{ width: '100%', padding: '10px 14px 10px 38px', borderRadius: 8, border: '1px solid var(--border-strong)', backgroundColor: 'var(--surface)', color: 'var(--text)', fontSize: 14 }}
          />
        </div>
        <span style={{ color: 'var(--text-muted)', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
          <RefreshCw size={13} /> {rowsCount} shown, auto-refresh 15s
        </span>
      </div>

      {(attendeesError && tab === 'attendees') || (appsError && tab === 'exhibitors') ? (
        <div className="card" style={{ color: 'var(--danger-text)' }}>
          Data load nahi ho saka. Backend chal raha hai ya nahi check karo.
        </div>
      ) : loading ? (
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
          <Loader2 size={28} style={{ animation: 'spin 1s linear infinite' }} />
        </div>
      ) : (
        <div style={{ overflowX: 'auto', border: '1px solid var(--border)', borderRadius: 12, backgroundColor: 'var(--surface)' }}>
          {tab === 'attendees' ? (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr>
                  <th style={th}>Attendee</th>
                  <th style={th}>Expo</th>
                  <th style={th}>Ticket</th>
                  <th style={th}>Registered</th>
                  <th style={{ ...th, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {attRows.map((r) => (
                  <tr key={r._id}>
                    <td style={td}>
                      <div style={{ fontWeight: 600 }}>{r.user?.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{r.user?.email}</div>
                    </td>
                    <td style={td}>{r.expo?.title}</td>
                    <td style={{ ...td, fontFamily: 'ui-monospace, Menlo, monospace', color: 'var(--primary-text)' }}>{r.ticketNumber || '-'}</td>
                    <td style={td}>{fmtDate(r.registeredAt, { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                    <td style={{ ...td, textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button
                        className="btn btn-secondary btn-sm"
                        disabled={busyId === r._id || !r.ticketNumber}
                        onClick={() => downloadTicket(r)}
                        title="Download ticket PDF"
                        style={{ marginRight: 6 }}
                      >
                        <Ticket size={14} />
                      </button>
                      <button className="btn btn-secondary btn-sm" disabled={busyId === r._id} onClick={() => removeRegistration(r)} title="Remove registration">
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
                {attRows.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ ...td, textAlign: 'center', color: 'var(--text-muted)', padding: 36 }}>
                      {q ? 'Is search se koi registration nahi mili.' : 'Abhi tak is expo me kisi attendee ne register nahi kiya.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr>
                  <th style={th}>Company</th>
                  <th style={th}>Expo</th>
                  <th style={th}>Applied</th>
                  <th style={th}>Status</th>
                  <th style={{ ...th, textAlign: 'right' }}>Review</th>
                </tr>
              </thead>
              <tbody>
                {appRows.map((a) => (
                  <tr key={a._id}>
                    <td style={td}>
                      <div style={{ fontWeight: 600 }}>{a.exhibitor?.companyName}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{a.exhibitor?.contactEmail}</div>
                    </td>
                    <td style={td}>{a.expo?.title}</td>
                    <td style={td}>{fmtDate(a.createdAt, { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                    <td style={td}>
                      <span className={`badge ${STATUS_BADGE[a.status] || 'badge-info'}`} style={{ textTransform: 'capitalize' }}>
                        {a.status}
                      </span>
                    </td>
                    <td style={{ ...td, textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button className="btn btn-secondary btn-sm" disabled={busyId === a._id || a.status === 'approved'} onClick={() => review(a, 'approved')} style={{ marginRight: 6 }} title="Approve">
                        <Check size={14} />
                      </button>
                      <button className="btn btn-secondary btn-sm" disabled={busyId === a._id || a.status === 'rejected'} onClick={() => review(a, 'rejected')} title="Reject">
                        <X size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
                {appRows.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ ...td, textAlign: 'center', color: 'var(--text-muted)', padding: 36 }}>
                      {q ? 'Is search se koi application nahi mili.' : 'Abhi tak kisi company ne is expo ke liye apply nahi kiya.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
};

export default Registrations;
