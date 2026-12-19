import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import AuthLayout from '../../components/auth/AuthLayout';
import PasswordInput from '../../components/auth/PasswordInput';
import { UserPlus, Check, X, User, Store } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'attendee',
    password: '',
    confirmPassword: '',
  });

  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Phone input restriction: Only allow digits and max 11 length
    if (name === 'phone') {
      const cleanPhone = value.replace(/\D/g, ''); // Non-numeric characters remove kar do
      if (cleanPhone.length <= 11) {
        setFormData({ ...formData, phone: cleanPhone });
      }
      return;
    }

    setFormData({ ...formData, [name]: value });
  };

  const handleRoleSelect = (roleValue) => {
    setFormData({ ...formData, role: roleValue });
  };

  // Regex & Validations
  const hasMinLength = formData.password.length >= 8;
  const hasUpper = /[A-Z]/.test(formData.password);
  const hasLower = /[a-z]/.test(formData.password);
  const hasNumber = /[0-9]/.test(formData.password);
  const isMatch = formData.password && formData.password === formData.confirmPassword;

  // Phone validation: Exactly 11 digits (Regex)
  const isPhoneValid = /^\d{11}$/.test(formData.phone);

  // Strength score
  const passedCriteria = [hasMinLength, hasUpper, hasLower, hasNumber].filter(Boolean).length;
  const getStrengthMeta = () => {
    if (!formData.password) return { label: '', color: 'var(--border)', width: '0%' };
    if (passedCriteria <= 1) return { label: 'Weak', color: 'var(--danger-text)', width: '25%' };
    if (passedCriteria === 2) return { label: 'Fair', color: '#f59e0b', width: '50%' };
    if (passedCriteria === 3) return { label: 'Good', color: '#06b6d4', width: '75%' };
    return { label: 'Strong', color: 'var(--success-text)', width: '100%' };
  };

  const strength = getStrengthMeta();

  const handleSubmit = async (e) => {
    e.preventDefault();

    // 1. Phone number validation check
    if (!isPhoneValid) {
      showToast('Phone number must contain exactly 11 digits.', 'error');
      return;
    }

    // 2. Password match check
    if (formData.password !== formData.confirmPassword) {
      showToast('Passwords do not match. Please verify.', 'error');
      return;
    }

    // 3. Password strength check
    if (!hasMinLength || !hasUpper || !hasLower || !hasNumber) {
      showToast(
        'Password must be at least 8 characters and include uppercase, lowercase, and numbers.',
        'error'
      );
      return;
    }

    setLoading(true);
    
    // Explicitly passing role and phone payload
    const res = await register({
      name: formData.name.trim(),
      email: formData.email.trim(),
      password: formData.password,
      role: formData.role, // 'attendee' | 'exhibitor'
      phone: formData.phone,
    });

    setLoading(false);

    if (res?.success) {
      showToast(`Welcome to EventSphere, ${res.user?.name || formData.name}! Your account is active.`, 'success');
      
      const roleRoutes = {
        admin: '/admin/dashboard',
        exhibitor: '/exhibitor/dashboard',
        attendee: '/attendee/dashboard',
      };
      
      const userRole = res.user?.role || formData.role;
      navigate(roleRoutes[userRole] || '/attendee/dashboard', { replace: true });
    } else {
      showToast(res?.message || 'Registration failed. Please try again.', 'error');
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join EventSphere as an Attendee or Exhibitor."
      activeRole={formData.role}
      badgeText="JOIN PLATFORM"
    >
      <style>{`
        .role-selector-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 0.75rem;
          margin-top: 0.5rem;
          margin-bottom: 1.25rem;
        }
        .role-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 0.85rem 0.5rem;
          border: 1.5px solid var(--border);
          border-radius: 0.75rem;
          background-color: var(--surface);
          cursor: pointer;
          transition: all 0.2s ease-in-out;
          outline: none;
        }
        .role-card:hover {
          border-color: var(--border-strong);
          background-color: var(--surface-2);
        }
        .role-card.active {
          border-color: var(--primary-text);
          background-color: var(--primary-soft);
          color: var(--primary-text);
          box-shadow: 0 2px 4px rgba(99, 102, 241, 0.1);
        }
        .role-icon {
          margin-bottom: 0.4rem;
          color: var(--text-muted);
          transition: color 0.2s ease;
        }
        .role-card.active .role-icon {
          color: var(--primary-text);
        }
        .role-info {
          display: flex;
          flex-direction: column;
        }
        .role-title {
          font-weight: 600;
          font-size: 0.85rem;
          color: var(--text);
        }
        .role-card.active .role-title {
          color: var(--primary-text);
        }
        .role-desc {
          font-size: 0.7rem;
          color: var(--text-muted);
          margin-top: 2px;
        }
        .phone-hint {
          font-size: 0.75rem;
          margin-top: 4px;
          display: block;
        }
        .phone-hint.valid { color: var(--success-text); }
        .phone-hint.invalid { color: var(--danger-text); }

        @media (max-width: 640px) {
          .role-selector-grid {
            grid-template-columns: 1fr;
          }
          .role-card {
            flex-direction: row;
            align-items: center;
            text-align: left;
            padding: 0.75rem 1rem;
            gap: 0.75rem;
          }
          .role-icon {
            margin-bottom: 0;
          }
        }
      `}</style>

      <form onSubmit={handleSubmit} className="auth-form-content">
        
        {/* Role Selection */}
        <div className="form-group">
          <label className="form-label">Select Account Role *</label>
          <div className="role-selector-grid">
            <button
              type="button"
              className={`role-card ${formData.role === 'attendee' ? 'active' : ''}`}
              onClick={() => handleRoleSelect('attendee')}
            >
              <User size={20} className="role-icon" />
              <div className="role-info">
                <span className="role-title">Attendee</span>
                <span className="role-desc">Explore & Attend</span>
              </div>
            </button>

            <button
              type="button"
              className={`role-card ${formData.role === 'exhibitor' ? 'active' : ''}`}
              onClick={() => handleRoleSelect('exhibitor')}
            >
              <Store size={20} className="role-icon" />
              <div className="role-info">
                <span className="role-title">Exhibitor</span>
                <span className="role-desc">Lease Booths</span>
              </div>
            </button>
          </div>
        </div>

        {/* Name */}
        <div className="form-group">
          <label className="form-label" htmlFor="reg-name">
            Full Name *
          </label>
          <input
            id="reg-name"
            name="name"
            type="text"
            className="form-input"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g. Sarah Jenkins"
            required
            autoComplete="name"
          />
        </div>

        <div className="form-grid-2">
          {/* Email */}
          <div className="form-group">
            <label className="form-label" htmlFor="reg-email">
              Email Address *
            </label>
            <input
              id="reg-email"
              name="email"
              type="email"
              className="form-input"
              value={formData.email}
              onChange={handleChange}
              placeholder="sarah@example.com"
              required
              autoComplete="email"
            />
          </div>

          {/* Phone Number (Strict 11 Digits Validation) */}
          <div className="form-group">
            <label className="form-label" htmlFor="reg-phone">
              Phone Number (11 Digits) *
            </label>
            <input
              id="reg-phone"
              name="phone"
              type="text"
              inputMode="numeric"
              className="form-input"
              value={formData.phone}
              onChange={handleChange}
              placeholder="03001234567"
              required
              maxLength={11}
              autoComplete="tel"
            />
            {formData.phone && (
              <span className={`phone-hint ${isPhoneValid ? 'valid' : 'invalid'}`}>
                {formData.phone.length}/11 digits {isPhoneValid ? '✓ Valid' : '✗ Must be 11 digits'}
              </span>
            )}
          </div>
        </div>

        {/* Password */}
        <div className="form-group">
          <label className="form-label" htmlFor="reg-password">
            Password *
          </label>
          <PasswordInput
            id="reg-password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Create a strong password"
            required
            autoComplete="new-password"
          />

          {formData.password && (
            <div className="password-strength-bar-wrapper">
              <div className="password-strength-header">
                <span className="strength-label">Strength:</span>
                <span className="strength-value" style={{ color: strength.color, fontWeight: 700 }}>
                  {strength.label}
                </span>
              </div>
              <div className="password-meter-track">
                <div
                  className="password-meter-fill"
                  style={{ width: strength.width, backgroundColor: strength.color }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Confirm Password */}
        <div className="form-group">
          <label className="form-label" htmlFor="reg-confirmPassword">
            Confirm Password *
          </label>
          <PasswordInput
            id="reg-confirmPassword"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Re-enter your password"
            required
            autoComplete="new-password"
          />
        </div>

        {/* Requirements Checklist */}
        <div className="password-checklist">
          <div className={`checklist-item ${hasMinLength ? 'met' : ''}`}>
            {hasMinLength ? <Check size={14} /> : <X size={14} />} 8+ characters
          </div>
          <div className={`checklist-item ${hasUpper ? 'met' : ''}`}>
            {hasUpper ? <Check size={14} /> : <X size={14} />} Uppercase letter
          </div>
          <div className={`checklist-item ${hasLower ? 'met' : ''}`}>
            {hasLower ? <Check size={14} /> : <X size={14} />} Lowercase letter
          </div>
          <div className={`checklist-item ${hasNumber ? 'met' : ''}`}>
            {hasNumber ? <Check size={14} /> : <X size={14} />} At least one number
          </div>
          {formData.confirmPassword && (
            <div className={`checklist-item ${isMatch ? 'met' : ''}`}>
              {isMatch ? <Check size={14} /> : <X size={14} />} Passwords match
            </div>
          )}
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-block btn-lg"
          disabled={loading}
          style={{ marginTop: '1.25rem' }}
        >
          {loading ? (
            <span className="btn-loading-flex">
              <span className="btn-spinner" /> Creating Account...
            </span>
          ) : (
            <span className="btn-flex">
              <UserPlus size={18} /> Complete Registration
            </span>
          )}
        </button>
      </form>

      <div className="auth-form-footer">
        Already registered with EventSphere?{' '}
        <Link to="/login" className="auth-link-primary">
          Sign in here
        </Link>
      </div>
    </AuthLayout>
  );
};

export default Register;