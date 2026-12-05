import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { jsPDF } from 'jspdf';
import {
  Calendar,
  MapPin,
  CheckCircle2,
  Store,
  Ticket,
  Download,
  Info
} from 'lucide-react';

const ExpoDetails = () => {
  const { id } = useParams();
  const { showToast } = useToast();

  const [expo, setExpo] = useState(null);
  const [registered, setRegistered] = useState(false);
  const [ticketData, setTicketData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);

  useEffect(() => {
    const fetchExpoData = async () => {
      setLoading(true);
      try {
        // 1. Fetch Expo Details from Backend
        const resExpo = await api.get(`/expos/${id}`);
        const expoObj = resExpo.data?.expo || resExpo.data?.data || resExpo.data;
        setExpo(expoObj);

        // 2. Check Registration Status from Backend
        try {
          const regRes = await api.get(`/event-registrations/check/${id}`);
          if (regRes.data?.isRegistered || regRes.data?.registered) {
            setRegistered(true);
            setTicketData(regRes.data.ticketNumber || regRes.data?.registration?.ticketNumber);
          }
        } catch (e) {
          console.warn("Registration status check skipped:", e);
        }

      } catch (err) {
        console.error("Error fetching Expo details:", err);
        showToast('Backend se data load nahi ho saka.', 'error');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchExpoData();
    }
  }, [id, showToast]);

  // PDF Ticket Generator
  const generatePDFTicket = (ticketNo) => {
    if (!expo) return;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

    doc.setFillColor(15, 23, 42);
    doc.rect(15, 15, 180, 45, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.text('EVENTSPHERE OFFICIAL PASS', 22, 28);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(148, 163, 184);
    doc.text(`Ticket Reference: ${ticketNo || 'ES-REGISTERED-PASS'}`, 22, 38);
    doc.text(`Access Type: Verified Professional Attendee`, 22, 45);

    doc.setDrawColor(203, 213, 225);
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(15, 68, 180, 125, 4, 4, 'FD');

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text(expo.title || 'Event Pass', 22, 82);

    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(`Theme: ${expo.theme || 'Exhibition'}`, 22, 91);

    doc.setFillColor(255, 255, 255);
    doc.roundedRect(22, 102, 166, 42, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('EVENT SCHEDULE & VENUE DETAILS', 28, 112);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(71, 85, 105);
    const startDate = expo.date?.start ? new Date(expo.date.start).toLocaleDateString() : 'TBA';
    const endDate = expo.date?.end ? new Date(expo.date.end).toLocaleDateString() : 'TBA';
    doc.text(`Dates: ${startDate} to ${endDate}`, 28, 122);
    doc.text(`Venue: ${expo.location?.venue || 'Venue TBA'}, ${expo.location?.city || ''}`, 28, 130);
    doc.text(`Address: ${expo.location?.address || ''}`, 28, 138);

    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text('Please present this digital pass or printed copy at the entrance gates.', 22, 172);

    doc.save(`EventSphere-Pass-${(expo.title || 'Event').replace(/\s+/g, '_')}.pdf`);
  };

  // Registration Action
  const handleRegister = async () => {
    setRegistering(true);
    try {
      const res = await api.post(`/event-registrations/expo/${id}`);
      const tNo = res.data?.registration?.ticketNumber || res.data?.ticketNumber || 'ES-PASS-CONFIRMED';
      setTicketData(tNo);
      setRegistered(true);
      showToast('Registration Successful! Pass Download ho raha hai...', 'success');
      generatePDFTicket(tNo);
    } catch (err) {
      console.error("Registration error:", err);
      showToast(err.response?.data?.message || 'Registration failed.', 'error');
    } finally {
      setRegistering(false);
    }
  };

  if (loading && !expo) {
    return (
      <div className="card text-center" style={{ padding: '4rem' }}>
        <h3>Backend se details load ho rahi hain...</h3>
      </div>
    );
  }

  if (!expo) {
    return (
      <div className="card text-center" style={{ padding: '4rem' }}>
        <h3>Is Event ka data Backend me nahi mila.</h3>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', paddingBottom: '3rem' }}>
      {/* Header Banner */}
      <div
        style={{
          backgroundColor: '#0f172a',
          color: '#ffffff',
          borderRadius: 'var(--radius-lg)',
          padding: '2.5rem 2rem',
          marginBottom: '1.5rem',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        }}
      >
        <span
          className="badge badge-info"
          style={{ marginBottom: '0.75rem', textTransform: 'uppercase', fontWeight: 600, display: 'inline-block' }}
        >
          {expo.theme || 'Exhibition'}
        </span>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 900, color: '#ffffff', letterSpacing: '-0.02em', margin: '0 0 1rem 0' }}>
          {expo.title}
        </h1>
        <div style={{ display: 'flex', gap: '1.5rem', color: '#cbd5e1', fontSize: '0.95rem', flexWrap: 'wrap' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Calendar size={16} />
            {expo.date?.start ? new Date(expo.date.start).toLocaleDateString() : 'TBA'} - {expo.date?.end ? new Date(expo.date.end).toLocaleDateString() : 'TBA'}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <MapPin size={16} />
            {expo.location?.venue || 'Venue TBA'}, {expo.location?.city || ''}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Store size={16} />
            {expo.totalBooths || 0} Booths
          </span>
        </div>
      </div>

      {/* CTA Bar */}
      <div
        className="card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem',
          flexWrap: 'wrap',
          gap: '1rem',
          backgroundColor: '#fff',
          border: '1px solid #e2e8f0',
        }}
      >
        <div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Exhibition Pass Status</div>
          <div style={{ fontWeight: 700, fontSize: '1.15rem', color: '#0f172a' }}>
            {registered ? 'Pass Active & Verified' : 'Free Pass Available'}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {registered ? (
            <>
              <span className="badge badge-success" style={{ padding: '0.65rem 1.25rem', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <CheckCircle2 size={16} /> Registered
              </span>
              <button onClick={() => generatePDFTicket(ticketData || 'ES-PASS-CONFIRMED')} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
                <Download size={16} /> Download PDF Ticket
              </button>
            </>
          ) : (
            <button onClick={handleRegister} disabled={registering} className="btn btn-primary btn-lg" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
              <Ticket size={18} /> {registering ? 'Processing...' : 'Register & Get Pass'}
            </button>
          )}
        </div>
      </div>

      {/* Overview Section */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Info size={20} color="var(--primary)" /> About This Exhibition
          </h3>
          <p style={{ color: 'var(--text-main)', lineHeight: 1.7, fontSize: '1.05rem' }}>
            {expo.description || 'No description added for this event.'}
          </p>
        </div>

        <div className="card">
          <h3 className="card-title" style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapPin size={20} color="var(--primary)" /> Venue Details
          </h3>
          <p style={{ color: 'var(--text-main)', margin: '0.3rem 0' }}><strong>Venue:</strong> {expo.location?.venue || 'N/A'}</p>
          <p style={{ color: 'var(--text-main)', margin: '0.3rem 0' }}><strong>Address:</strong> {expo.location?.address || 'N/A'}</p>
          <p style={{ color: 'var(--text-main)', margin: '0.3rem 0' }}><strong>City:</strong> {expo.location?.city || 'N/A'}</p>
        </div>
      </div>
    </div>
  );
};

export default ExpoDetails;