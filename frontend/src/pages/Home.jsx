import React, { Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar, Store, Users, ArrowRight, Sparkles, ShieldCheck, Layers, BarChart3,
  CheckCircle2, Ticket, Mic2, Boxes, Crown, Megaphone, Compass,
} from 'lucide-react';
import Reveal from '../components/fx/Reveal';
import CountUp from '../components/fx/CountUp';
import useLiveStats from '../hooks/useLiveStats';
import useFeatured from '../hooks/useFeatured';

const Scene3D = lazy(() => import('../components/fx/Scene3D'));

const features = [
  { icon: Store, color: 'violet', title: 'Exhibitor Portal', text: 'Book event booths, upload your company profile, showcase offerings, and track application approvals in real time.' },
  { icon: Users, color: 'cyan', title: 'Attendee Directory', text: 'Explore exhibition floor plans, view verified participating companies, and locate assigned booths effortlessly.' },
  { icon: ShieldCheck, color: 'amber', title: 'Admin Operations', text: 'Full control over booth allocations, company profile moderation, event listings, and overall platform stats.' },
  { icon: Layers, color: 'pink', title: 'Live Floor Plans', text: 'Interactive booth maps that show what is available, pending, or already taken.' },
  { icon: Calendar, color: 'green', title: 'Sessions & Schedules', text: 'Keynotes, workshops and stages in one timetable that attendees can bookmark.' },
  { icon: BarChart3, color: 'indigo', title: 'Analytics & Reports', text: 'Registrations, booth usage and top exhibitors at a glance, with PDF export.' },
];

const roles = [
  { icon: Crown, color: 'violet', name: 'Admin', text: 'Governs expos, users, booths and product moderation.' },
  { icon: Megaphone, color: 'pink', name: 'Organizer', text: 'Plans the floor, programs sessions and reviews applications.' },
  { icon: Store, color: 'cyan', name: 'Exhibitor', text: 'Applies for booths, lists products and meets visitors.' },
  { icon: Compass, color: 'green', name: 'Attendee', text: 'Discovers expos, builds a schedule and gets an event pass.' },
];

const steps = [
  { n: '01', icon: Boxes, title: 'Create the expo', text: 'Admins and organizers set dates, venue and the booth inventory.' },
  { n: '02', icon: Store, title: 'Exhibitors apply', text: 'Companies request booths and publish their products for review.' },
  { n: '03', icon: Ticket, title: 'Attendees join', text: 'Visitors register, get a pass and plan their day on the floor.' },
];


// 30 tiles standing in for the real booth inventory, in the same proportions as MongoDB.
const ISO_ORDER = [7, 22, 3, 16, 28, 11, 0, 19, 25, 5, 14, 9, 27, 1, 21, 12, 6, 24, 17, 2, 29, 10, 15, 4, 20, 8, 26, 13, 18, 23];
const buildIsoCells = (b) => {
  const cells = Array(30).fill('empty');
  if (!b || !b.total) return cells;
  const taken = Math.round((b.assigned / b.total) * 30);
  const pend = Math.round((b.pending / b.total) * 30);
  const free = Math.max(0, Math.min(30 - taken - pend, Math.round((b.available / b.total) * 30)));
  ISO_ORDER.forEach((slot, rank) => {
    if (rank < taken) cells[slot] = 'taken';
    else if (rank < taken + pend) cells[slot] = 'pend';
    else if (rank < taken + pend + free) cells[slot] = 'free';
  });
  return cells;
};

const Home = () => {
  const { stats, live } = useLiveStats();
  const { expos, companies } = useFeatured();
  const isoCells = buildIsoCells(stats?.booths);
  return (
  <div className="home">
    <div className="home-aurora" aria-hidden="true" />

    <header className="home-nav">
      <div className="home-nav-inner">
        <Link to="/" className="home-logo">
          <span className="home-logo-mark">ES</span>
          <span>EventSphere</span>
        </Link>
        <nav className="home-links" aria-label="Primary">
          <a href="#features">Features</a>
          <a href="#roles">Roles</a>
          <a href="#how">How it works</a>
          <Link to="/about">About</Link>
          <Link to="/faq">FAQ</Link>
        </nav>
        <div className="home-nav-cta">
          <Link to="/login" className="btn btn-outline btn-sm">Sign in</Link>
          <Link to="/register" className="btn btn-primary btn-sm">Get started</Link>
        </div>
      </div>
    </header>

    {/* Hero */}
    <section className="home-hero">
      <div className="home-hero-copy">
        <div className="home-badge"><Sparkles size={14} /> Next-Gen Exhibition Management</div>
        <h1>
          Manage Events, Booths &amp; Exhibitors
          <span className="home-grad"> Seamlessly in One Platform</span>
        </h1>
        <p>
          EventSphere powers interactive trade shows, exhibitor booth applications, real-time floor plans,
          and attendee directories with zero hassle.
        </p>
        <div className="home-cta">
          <Link to="/register" className="btn btn-primary btn-lg">Get Started Free <ArrowRight size={18} /></Link>
          <Link to="/login" className="btn btn-outline btn-lg">Sign In to Portal</Link>
        </div>
        <ul className="home-checks">
          <li><CheckCircle2 size={16} /> Four role dashboards</li>
          <li><CheckCircle2 size={16} /> Live booth floor plans</li>
          <li><CheckCircle2 size={16} /> Free to start</li>
        </ul>
      </div>

      <div className="home-hero-visual">
        <Suspense fallback={<div className="scene3d scene3d-fallback" />}>
          <Scene3D variant="hero" />
        </Suspense>
        {stats && (
          <>
            <div className="home-chip chip-a"><span className="dot ok" /> {stats.liveExpos} expo{stats.liveExpos === 1 ? '' : 's'} open now</div>
            <div className="home-chip chip-b"><Mic2 size={14} /> {stats.sessions} session{stats.sessions === 1 ? '' : 's'} scheduled</div>
            <div className="home-chip chip-c"><Ticket size={14} /> {stats.registrations} registration{stats.registrations === 1 ? '' : 's'}</div>
          </>
        )}
      </div>
    </section>

    {/* Stats (live from the database) */}
    <section className="home-stats">
      <Reveal className="home-stat"><b><CountUp to={stats?.expos} /></b><span>Expos</span></Reveal>
      <Reveal className="home-stat" delay={80}><b><CountUp to={stats?.exhibitors} /></b><span>Exhibitors</span></Reveal>
      <Reveal className="home-stat" delay={160}><b><CountUp to={stats?.attendees} /></b><span>Attendees</span></Reveal>
      <Reveal className="home-stat" delay={240}><b><CountUp to={stats?.registrations} /></b><span>Registrations</span></Reveal>
      <div className="home-live">
        <i className={live ? 'on' : ''} /> {live ? 'Live data, updates every 20 seconds' : 'Connecting to live data...'}
      </div>
    </section>

    {/* Live expos from the database */}
    <section id="expos" className="home-section">
      <Reveal className="home-head">
        <span className="home-eyebrow">Happening now</span>
        <h2>Expos on the platform</h2>
        <p>Pulled live from the database. New expos appear here as soon as an admin publishes them.</p>
      </Reveal>
      {expos && expos.length > 0 ? (
        <div className="home-grid">
          {expos.map((ex, i) => (
            <Reveal key={ex._id} delay={i * 70} className="home-card tilt tone-violet">
              <span className={`home-expo-status s-${ex.status}`}>{ex.status}</span>
              <h3>{ex.title}</h3>
              <p>{ex.theme || 'Expo'}</p>
              <ul className="home-expo-meta">
                <li><Calendar size={14} /> {ex.date?.start ? new Date(ex.date.start).toLocaleDateString() : 'Date to be announced'}</li>
                <li><Layers size={14} /> {[ex.location?.venue, ex.location?.city].filter(Boolean).join(', ') || 'Venue to be announced'}</li>
                <li><Boxes size={14} /> {ex.totalBooths ?? 0} booths</li>
              </ul>
            </Reveal>
          ))}
        </div>
      ) : (
        <Reveal className="home-empty">
          <p>{expos ? 'No expo is published yet. Once an admin publishes one, it shows up here.' : 'Loading expos from the database...'}</p>
        </Reveal>
      )}
      {companies && companies.length > 0 && (
        <Reveal className="home-companies">
          <span>Exhibitors:</span>
          {companies.map((c) => (<b key={c._id}>{c.companyName}</b>))}
        </Reveal>
      )}
    </section>

    {/* Features */}
    <section id="features" className="home-section">
      <Reveal className="home-head">
        <span className="home-eyebrow">Features</span>
        <h2>Everything an expo needs, on one floor</h2>
        <p>From the first booth request to the last keynote, every step has a place.</p>
      </Reveal>
      <div className="home-grid">
        {features.map((f, i) => {
          const Icon = f.icon;
          return (
            <Reveal key={f.title} delay={i * 70} className={`home-card tilt tone-${f.color}`}>
              <div className="home-card-icon"><Icon size={24} /></div>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </Reveal>
          );
        })}
      </div>
    </section>

    {/* Isometric floor */}
    <section className="home-section home-iso-wrap">
      <Reveal className="home-iso-copy">
        <span className="home-eyebrow">Floor plan</span>
        <h2>See the whole hall before anyone walks in</h2>
        <p>Booths are color coded by status. This plate mirrors the real booth inventory in the database{stats?.booths?.total ? ` (${stats.booths.total} booths)` : ', and fills in once booths are created'}.</p>
        <ul className="home-legend">
          <li><i className="lg-free" /> Available{stats?.booths ? ` (${stats.booths.available})` : ''}</li>
          <li><i className="lg-pend" /> Pending{stats?.booths ? ` (${stats.booths.pending})` : ''}</li>
          <li><i className="lg-taken" /> Assigned{stats?.booths ? ` (${stats.booths.assigned})` : ''}</li>
        </ul>
      </Reveal>
      <div className="home-iso" aria-hidden="true">
        <div className="iso-plane">
          {isoCells.map((state, i) => (
            <span key={i} className={`iso-booth ${state}`} style={{ '--d': `${(i % 6) * 70 + Math.floor(i / 6) * 90}ms` }} />
          ))}
        </div>
      </div>
    </section>

    {/* Roles */}
    <section id="roles" className="home-section">
      <Reveal className="home-head">
        <span className="home-eyebrow">Roles</span>
        <h2>One platform, four experiences</h2>
        <p>Each role signs in to a dashboard built for exactly what they do.</p>
      </Reveal>
      <div className="home-grid roles">
        {roles.map((r, i) => {
          const Icon = r.icon;
          return (
            <Reveal key={r.name} delay={i * 80} className={`home-card tilt tone-${r.color}`}>
              <div className="home-card-icon"><Icon size={24} /></div>
              <h3>{r.name}</h3>
              <p>{r.text}</p>
            </Reveal>
          );
        })}
      </div>
    </section>

    {/* How it works */}
    <section id="how" className="home-section">
      <Reveal className="home-head">
        <span className="home-eyebrow">How it works</span>
        <h2>From idea to opening day in three steps</h2>
      </Reveal>
      <div className="home-steps">
        {steps.map((s, i) => {
          const Icon = s.icon;
          return (
            <Reveal key={s.n} delay={i * 100} className="home-step tilt">
              <span className="home-step-n">{s.n}</span>
              <div className="home-card-icon tone-violet"><Icon size={22} /></div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </Reveal>
          );
        })}
      </div>
    </section>

    {/* CTA */}
    <section className="home-section">
      <Reveal className="home-cta-banner">
        <h2>Ready to run your next expo?</h2>
        <p>Create a free account and explore the platform in minutes.</p>
        <div className="home-cta">
          <Link to="/register" className="btn btn-primary btn-lg">Create account <ArrowRight size={18} /></Link>
          <Link to="/login" className="btn btn-outline btn-lg">Sign in</Link>
        </div>
      </Reveal>
    </section>

    <footer className="home-footer">
      <div className="home-logo"><span className="home-logo-mark">ES</span><span>EventSphere</span></div>
      <div className="home-footer-links">
        <Link to="/about">About</Link>
        <Link to="/faq">FAQ</Link>
        <Link to="/login">Sign in</Link>
        <Link to="/register">Register</Link>
      </div>
      <small>&copy; {new Date().getFullYear()} EventSphere. Expo management system.</small>
    </footer>
  </div>
  );
};

export default Home;
