import React, { Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import useLiveStats from '../../hooks/useLiveStats';
import CountUp from '../fx/CountUp';
import { Sparkles, Calendar, Layers, ShieldCheck, ArrowLeft, CheckCircle2 } from 'lucide-react';

const Scene3D = lazy(() => import('../fx/Scene3D'));

const AuthLayout = ({
  children,
  title,
  subtitle,
  activeRole = 'attendee',
  badgeText = 'Expo & Event Platform',
}) => {
  const roleHighlights = {
    admin: {
      name: 'Executive Admin',
      color: 'var(--primary-text)',
      features: [
        'End-to-end expo creation & lifecycle governance',
        'Exhibitor vetting, auditing & document certification',
        'Real-time aggregated attendance & revenue analytics',
      ],
    },
    organizer: {
      name: 'Event Organizer',
      color: 'var(--primary-text)',
      features: [
        'Dynamic spatial floor planning & stall configuration',
        'Multi-track conference session & keynote programming',
        'Direct broadcasting & real-time notification alerts',
      ],
    },
    exhibitor: {
      name: 'Exhibitor Portal',
      color: '#06B6D4',
      features: [
        'Prime booth reservation on interactive floor plans',
        'Interactive digital product showcase & lead capture',
        'Direct inquiry messaging with registered attendees',
      ],
    },
    attendee: {
      name: 'Attendee Experience',
      color: 'var(--success-text)',
      features: [
        'Instant digital event passes & QR registration',
        'Personalized keynote timetables & session bookmarks',
        'Interactive expo floor navigation & vendor discovery',
      ],
    },
  };

  const currentRole = roleHighlights[activeRole] || roleHighlights.attendee;
  const { stats } = useLiveStats(30000);

  return (
    <div className="auth-split-wrapper">
      {/* Left Brand Showcase Column */}
      <div className="auth-brand-column">
        <div className="auth-brand-backdrop-glow" />
        <Suspense fallback={null}>
          <Scene3D variant="ambient" className="auth-scene" />
        </Suspense>
        
        <div className="auth-brand-content">
          <Link to="/" className="auth-brand-logo">
            <div className="auth-logo-symbol">
              <span>ES</span>
            </div>
            <div className="auth-logo-text">
              <span className="brand-name">EventSphere</span>
              <span className="brand-tagline">Expo Management System</span>
            </div>
          </Link>

          <div className="auth-hero-copy">
            <div className="auth-role-pill">
              <Sparkles size={14} />
              <span>{badgeText || currentRole.name}</span>
            </div>
            <h1 className="auth-hero-heading">
              Connect. Showcase. <span className="text-gradient">Discover.</span>
            </h1>
            <p className="auth-hero-description">
              The premier platform powering world-class expos, interactive trade shows, and industry conferences.
            </p>
          </div>

          <div className="auth-features-list">
            {currentRole.features.map((feature, idx) => (
              <div key={idx} className="auth-feature-item">
                <div className="auth-feature-check">
                  <CheckCircle2 size={16} />
                </div>
                <span>{feature}</span>
              </div>
            ))}
          </div>

          <div className="auth-stat-card-row">
            <div className="auth-mini-stat">
              <div className="stat-num"><CountUp to={stats?.expos} /></div>
              <div className="stat-label">Expos</div>
            </div>
            <div className="auth-mini-stat">
              <div className="stat-num"><CountUp to={stats?.exhibitors} /></div>
              <div className="stat-label">Exhibitors</div>
            </div>
            <div className="auth-mini-stat">
              <div className="stat-num"><CountUp to={stats?.attendees} /></div>
              <div className="stat-label">Attendees</div>
            </div>
          </div>

          <div className="auth-footer-note">
            &copy; {new Date().getFullYear()} EventSphere Inc. Enterprise Security &amp; ISO 27001 Certified.
          </div>
        </div>
      </div>

      {/* Right Form Column */}
      <div className="auth-form-column">
        <div className="auth-form-header-bar">
          <Link to="/" className="auth-back-link">
            <ArrowLeft size={16} />
            <span>Back to Home</span>
          </Link>
        </div>

        <div className="auth-form-card">
          <div className="auth-card-title-group">
            <h2 className="auth-card-title">{title}</h2>
            {subtitle && <p className="auth-card-subtitle">{subtitle}</p>}
          </div>

          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
