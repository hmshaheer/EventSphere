import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';

/* ------------------------------------------------------------------ *
 *  EventSphere PDF kit: premium ticket + branded report layout.
 *  Colors: ink navy, champagne gold, ivory. jsPDF uses RGB triples.
 * ------------------------------------------------------------------ */
const INK = [10, 14, 28];
const PANEL = [18, 25, 48];
const PANEL_2 = [24, 33, 62];
const GOLD = [201, 169, 110];
const GOLD_SOFT = [226, 205, 160];
const IVORY = [245, 239, 227];
const MUTED = [142, 151, 181];
const WHITE = [255, 255, 255];

// jsPDF's built-in fonts only cover Latin-1, so unknown characters are replaced.
const safe = (v, fallback = '') => {
  const s = v === null || v === undefined || v === '' ? fallback : String(v);
  return s.replace(/[^\u0020-\u007E\u00A0-\u00FF]/g, '?');
};

const fmtDate = (d, opts = { day: '2-digit', month: 'long', year: 'numeric' }) => {
  if (!d) return 'TBA';
  const x = new Date(d);
  return Number.isNaN(x.getTime()) ? 'TBA' : x.toLocaleDateString('en-GB', opts);
};
const fmtTime = (d) => {
  if (!d) return '';
  const x = new Date(d);
  return Number.isNaN(x.getTime()) ? '' : x.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
};

const fill = (doc, c) => doc.setFillColor(c[0], c[1], c[2]);
const stroke = (doc, c) => doc.setDrawColor(c[0], c[1], c[2]);
const ink = (doc, c) => doc.setTextColor(c[0], c[1], c[2]);

// Letter-spaced text with correct centering / right alignment (jsPDF ignores charSpace when measuring)
const spaced = (doc, text, x, y, space = 1.2, opts = {}) => {
  const { align, ...rest } = opts;
  let px = x;
  if (align === 'center' || align === 'right') {
    const w = doc.getTextWidth(text) + space * Math.max(0, text.length - 1);
    px = align === 'center' ? x - w / 2 : x - w;
  }
  doc.text(text, px, y, { charSpace: space, ...rest });
};

/* ============================ TICKET ============================== */
export const generateTicketPDF = async ({ expo = {}, ticketNumber, attendee = {}, registeredAt }) => {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const W = 297;
  const H = 210;
  const ticketNo = safe(ticketNumber, 'ES-PENDING');

  // Page ground + double gold frame
  fill(doc, INK);
  doc.rect(0, 0, W, H, 'F');
  stroke(doc, GOLD);
  doc.setLineWidth(0.5);
  doc.roundedRect(8, 8, W - 16, H - 16, 3, 3, 'S');
  doc.setLineWidth(0.15);
  doc.roundedRect(11, 11, W - 22, H - 22, 2, 2, 'S');

  // Brand line
  doc.setFont('times', 'bold');
  doc.setFontSize(15);
  ink(doc, GOLD);
  spaced(doc, 'EVENTSPHERE', 20, 27, 2.4);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  ink(doc, MUTED);
  spaced(doc, 'OFFICIAL ADMISSION PASS', W - 20, 27, 1.6, { align: 'right' });
  stroke(doc, GOLD);
  doc.setLineWidth(0.2);
  doc.line(20, 31, W - 20, 31);

  // Ticket card
  const tx = 20;
  const ty = 40;
  const tw = W - 40;
  const th = 128;
  const perfX = tx + tw - 78;

  fill(doc, PANEL);
  stroke(doc, GOLD);
  doc.setLineWidth(0.4);
  doc.roundedRect(tx, ty, tw, th, 4, 4, 'FD');

  // Stub panel (slightly lighter)
  fill(doc, PANEL_2);
  doc.roundedRect(perfX, ty + 0.4, tx + tw - perfX - 0.4, th - 0.8, 3.6, 3.6, 'F');
  fill(doc, PANEL_2);
  doc.rect(perfX, ty + 0.4, 8, th - 0.8, 'F'); // square the left edge of the stub

  // Gold accent bar on the left
  fill(doc, GOLD);
  doc.roundedRect(tx, ty + 14, 1.6, th - 28, 0.8, 0.8, 'F');

  // Perforation + notches
  stroke(doc, GOLD_SOFT);
  doc.setLineWidth(0.3);
  doc.setLineDashPattern([1.4, 1.4], 0);
  doc.line(perfX, ty + 6, perfX, ty + th - 6);
  doc.setLineDashPattern([], 0);
  fill(doc, INK);
  doc.circle(perfX, ty, 4, 'F');
  doc.circle(perfX, ty + th, 4, 'F');
  stroke(doc, GOLD);
  doc.setLineWidth(0.4);

  // ---- Main section ----
  const mx = tx + 14;
  const mw = perfX - mx - 12;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  ink(doc, GOLD);
  spaced(doc, 'YOU ARE INVITED TO', mx, ty + 16, 2);

  doc.setFont('times', 'bold');
  doc.setFontSize(27);
  ink(doc, IVORY);
  const titleLines = doc.splitTextToSize(safe(expo.title, 'Exhibition Pass'), mw).slice(0, 2);
  doc.text(titleLines, mx, ty + 30, { lineHeightFactor: 1.1 });
  const afterTitle = ty + 30 + (titleLines.length - 1) * 11;

  if (expo.theme) {
    doc.setFont('times', 'italic');
    doc.setFontSize(12);
    ink(doc, GOLD_SOFT);
    doc.text(safe(expo.theme), mx, afterTitle + 9);
  }

  stroke(doc, GOLD);
  doc.setLineWidth(0.25);
  doc.line(mx, afterTitle + 16, mx + mw, afterTitle + 16);

  // Detail grid
  const start = expo.date?.start;
  const end = expo.date?.end;
  const dateText = start && end && fmtDate(start) !== fmtDate(end) ? `${fmtDate(start)}  -  ${fmtDate(end)}` : fmtDate(start);
  const venue = [expo.location?.venue, expo.location?.city].filter(Boolean).join(', ') || 'Venue to be announced';

  const cell = (label, value, x, y, maxW) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    ink(doc, MUTED);
    spaced(doc, label, x, y, 1.6);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    ink(doc, IVORY);
    const lines = doc.splitTextToSize(safe(value), maxW).slice(0, 2);
    doc.text(lines, x, y + 5.5);
  };

  const gy = afterTitle + 26;
  const colW = mw / 2 - 4;
  cell('DATE', dateText, mx, gy, mw);
  cell('VENUE', venue, mx, gy + 17, mw);
  cell('TICKET HOLDER', attendee.name || 'Registered attendee', mx, gy + 36, colW);
  cell('EMAIL', attendee.email || '-', mx + mw / 2, gy + 36, colW);
  cell('ACCESS', 'General admission', mx + mw / 2, gy, colW);

  // ---- Stub ----
  const sx = perfX + 8;
  const sw = tx + tw - perfX - 16;
  const cx = sx + sw / 2;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  ink(doc, GOLD);
  spaced(doc, 'ADMIT ONE', cx, ty + 15, 2.4, { align: 'center' });

  let qr = null;
  try {
    qr = await QRCode.toDataURL(`EVENTSPHERE|${ticketNo}|${expo._id || ''}`, {
      margin: 1,
      width: 360,
      errorCorrectionLevel: 'M',
      color: { dark: '#0A0E1C', light: '#FFFFFF' },
    });
  } catch {
    qr = null;
  }
  const qs = 46;
  fill(doc, WHITE);
  doc.roundedRect(cx - qs / 2 - 3, ty + 22, qs + 6, qs + 6, 2.5, 2.5, 'F');
  if (qr) doc.addImage(qr, 'PNG', cx - qs / 2, ty + 25, qs, qs);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  ink(doc, MUTED);
  spaced(doc, 'TICKET NUMBER', cx, ty + 88, 1.6, { align: 'center' });
  doc.setFont('courier', 'bold');
  doc.setFontSize(15);
  ink(doc, GOLD);
  spaced(doc, ticketNo, cx, ty + 97, 0.8, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  ink(doc, MUTED);
  doc.text(`Issued ${fmtDate(registeredAt || new Date(), { day: '2-digit', month: 'short', year: 'numeric' })}`, cx, ty + 106, {
    align: 'center',
  });
  doc.text('Scan at the entrance', cx, ty + 111, { align: 'center' });

  // Footer
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  ink(doc, MUTED);
  doc.text(
    'Please present this pass (printed or on screen) with a valid photo ID at the entrance. Non-transferable. Each ticket admits one person.',
    W / 2,
    H - 26,
    { align: 'center' }
  );
  doc.setFont('times', 'italic');
  doc.setFontSize(9);
  ink(doc, GOLD_SOFT);
  doc.text('Thank you for being part of the experience.', W / 2, H - 19, { align: 'center' });

  const name = safe(expo.title, 'Event').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'Event';
  doc.save(`EventSphere-Ticket-${name}-${ticketNo}.pdf`);
};

/* ============================ REPORTS ============================= */
const drawReportHeader = (doc, title, subtitle) => {
  const W = doc.internal.pageSize.getWidth();
  fill(doc, INK);
  doc.rect(0, 0, W, 34, 'F');
  fill(doc, GOLD);
  doc.rect(0, 34, W, 1.1, 'F');

  doc.setFont('times', 'bold');
  doc.setFontSize(17);
  ink(doc, GOLD);
  spaced(doc, 'EVENTSPHERE', 14, 17, 2.2);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  ink(doc, MUTED);
  spaced(doc, 'EXPO MANAGEMENT PLATFORM', 14, 24, 1.4);

  doc.setFont('times', 'bold');
  doc.setFontSize(14);
  ink(doc, IVORY);
  doc.text(safe(title), W - 14, 16, { align: 'right' });
  if (subtitle) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    ink(doc, GOLD_SOFT);
    doc.text(safe(subtitle), W - 14, 23, { align: 'right' });
  }
};

const drawFooters = (doc) => {
  const total = doc.getNumberOfPages();
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  for (let i = 1; i <= total; i += 1) {
    doc.setPage(i);
    stroke(doc, GOLD);
    doc.setLineWidth(0.2);
    doc.line(14, H - 14, W - 14, H - 14);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    ink(doc, [110, 118, 145]);
    doc.text('EventSphere - generated from live database records', 14, H - 9);
    doc.text(`Page ${i} of ${total}`, W - 14, H - 9, { align: 'right' });
  }
};

/**
 * Branded report with optional summary tiles and a zebra table.
 * columns: [{ header, key | get(row), w (relative width), align }]
 */
export const generateReportPDF = ({ title, subtitle, meta = [], summary = [], sections = [], filename }) => {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const W = 210;
  const H = 297;
  const L = 14;
  const R = W - 14;
  const usable = R - L;

  drawReportHeader(doc, title, subtitle);
  let y = 46;

  // Meta line
  if (meta.length) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    ink(doc, [100, 108, 135]);
    doc.text(meta.map(safe).join('   |   '), L, y);
    y += 8;
  }

  // Summary tiles
  if (summary.length) {
    const perRow = 3;
    const gap = 4;
    const tw = (usable - gap * (perRow - 1)) / perRow;
    summary.forEach((s, i) => {
      const col = i % perRow;
      const row = Math.floor(i / perRow);
      const x = L + col * (tw + gap);
      const ty = y + row * 22;
      fill(doc, [247, 243, 235]);
      stroke(doc, GOLD_SOFT);
      doc.setLineWidth(0.25);
      doc.roundedRect(x, ty, tw, 18, 2, 2, 'FD');
      fill(doc, GOLD);
      doc.rect(x, ty + 3, 0.9, 12, 'F');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.8);
      ink(doc, [110, 118, 145]);
      spaced(doc, safe(s.label).toUpperCase(), x + 5, ty + 6.5, 0.9);
      doc.setFont('times', 'bold');
      doc.setFontSize(15);
      ink(doc, INK);
      doc.text(safe(s.value, '0'), x + 5, ty + 14.5);
    });
    y += Math.ceil(summary.length / perRow) * 22 + 4;
  }

  const ensure = (need) => {
    if (y + need > H - 20) {
      doc.addPage();
      drawReportHeader(doc, title, subtitle);
      y = 46;
      return true;
    }
    return false;
  };

  sections.forEach((sec) => {
    ensure(24);
    doc.setFont('times', 'bold');
    doc.setFontSize(13);
    ink(doc, INK);
    doc.text(safe(sec.heading), L, y);
    fill(doc, GOLD);
    doc.rect(L, y + 2, 14, 0.9, 'F');
    y += 9;

    const cols = sec.columns || [];
    const totalW = cols.reduce((a, c) => a + (c.w || 1), 0);
    const widths = cols.map((c) => ((c.w || 1) / totalW) * usable);

    const header = () => {
      fill(doc, INK);
      doc.rect(L, y, usable, 8, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      ink(doc, GOLD);
      let x = L;
      cols.forEach((c, i) => {
        const tx = c.align === 'right' ? x + widths[i] - 2.5 : x + 2.5;
        spaced(doc, safe(c.header).toUpperCase(), tx, y + 5.3, 0.6, { align: c.align === 'right' ? 'right' : 'left' });
        x += widths[i];
      });
      y += 8;
    };

    header();
    const rows = sec.rows || [];
    if (!rows.length) {
      fill(doc, [250, 248, 243]);
      doc.rect(L, y, usable, 10, 'F');
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9);
      ink(doc, [110, 118, 145]);
      doc.text(safe(sec.empty || 'No records found.'), L + 3, y + 6.5);
      y += 12;
    }

    rows.forEach((r, idx) => {
      if (y + 8 > H - 20) {
        doc.addPage();
        drawReportHeader(doc, title, subtitle);
        y = 46;
        header();
      }
      fill(doc, idx % 2 === 0 ? [255, 255, 255] : [250, 247, 240]);
      doc.rect(L, y, usable, 8, 'F');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.3);
      ink(doc, [38, 44, 66]);
      let x = L;
      cols.forEach((c, i) => {
        const raw = c.get ? c.get(r, idx) : r[c.key];
        let txt = safe(raw, '-');
        const maxW = widths[i] - 5;
        while (doc.getTextWidth(txt) > maxW && txt.length > 2) txt = txt.slice(0, -2);
        if (txt !== safe(raw, '-')) txt = `${txt.trimEnd()}...`;
        const tx = c.align === 'right' ? x + widths[i] - 2.5 : x + 2.5;
        doc.text(txt, tx, y + 5.3, { align: c.align === 'right' ? 'right' : 'left' });
        x += widths[i];
      });
      y += 8;
    });
    stroke(doc, GOLD_SOFT);
    doc.setLineWidth(0.2);
    doc.line(L, y, R, y);
    y += 10;
  });

  drawFooters(doc);
  doc.save(filename || 'EventSphere-Report.pdf');
};

export { fmtDate, fmtTime, safe };
