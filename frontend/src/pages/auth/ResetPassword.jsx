import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import AuthLayout from '../../components/auth/AuthLayout';
import PasswordInput from '../../components/auth/PasswordInput';
import { KeyRound, CheckCircle, Check, X } from 'lucide-react';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isDone, setIsDone] = useState(false);

  // Requirements check
  const hasMinLength = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const isMatch = password && password === confirmPassword;

  const passedCriteria = [hasMinLength, hasUpper, hasLower, hasNumber].filter(Boolean).length;
  const getStrengthMeta = () => {
    if (!password) return { label: '', color: 'var(--border)', width: '0%' };
    if (passedCriteria <= 1) return { label: 'Weak', color: 'var(--danger-text)', width: '25%' };
    if (passedCriteria === 2) return { label: 'Fair', color: '#f59e0b', width: '50%' };
    if (passedCriteria === 3) return { label: 'Good', color: '#06b6d4', width: '75%' };
    return { label: 'Strong', color: 'var(--success-text)', width: '100%' };
  };
  const strength = getStrengthMeta();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      showToast('Passwords do not match.', 'error');
      return;
    }

    if (!hasMinLength || !hasUpper || !hasLower || !hasNumber) {
      showToast(
        'Password must be at least 8 characters and contain uppercase, lowercase, and numbers.',
        'error'
      );
      return;
    }

    setLoading(true);
    try {
      await api.post(`/auth/reset-password/${token}`, { password });
      showToast('Password reset successfully! You can now log in.', 'success');
      setIsDone(true);
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Failed to reset password. Link may have expired.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title={isDone ? 'Password Reset Complete' : 'Reset Your Password'}
      subtitle={
        isDone
          ? 'Your credentials have been updated.'
          : 'Enter your new secure password below.'
      }
      badgeText="TOKEN VERIFICATION"
    >
      {isDone ? (
        <div className="auth-success-view">
          <div className="auth-success-icon-badge">
            <CheckCircle size={48} className="text-success" />
          </div>
          <h3 className="auth-success-title">Password Reset Complete!</h3>
          <p className="auth-success-description">
            Your EventSphere password has been successfully updated.
          </p>
          <button
            type="button"
            onClick={() => navigate('/login', { replace: true })}
            className="btn btn-primary btn-block btn-lg"
            style={{ marginTop: '1.5rem' }}
          >
            Return to Login Screen
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="auth-form-content">
          <div className="form-group">
            <label className="form-label" htmlFor="reset-token-password">
              New Password *
            </label>
            <PasswordInput
              id="reset-token-password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter new password"
              required
              autoFocus
            />

            {password && (
              <div className="password-strength-bar-wrapper">
                <div className="password-strength-header">
                  <span className="strength-label">Strength:</span>
                  <span
                    className="strength-value"
                    style={{ color: strength.color, fontWeight: 700 }}
                  >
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

          <div className="form-group">
            <label className="form-label" htmlFor="reset-token-confirm">
              Confirm New Password *
            </label>
            <PasswordInput
              id="reset-token-confirm"
              name="confirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              required
            />
          </div>

          {/* Requirements Checklist */}
          <div className="password-checklist">
            <div className={`checklist-item ${hasMinLength ? 'met' : ''}`}>
              {hasMinLength ? <Check size={14} /> : <X size={14} />} At least 8 characters
            </div>
            <div className={`checklist-item ${hasUpper ? 'met' : ''}`}>
              {hasUpper ? <Check size={14} /> : <X size={14} />} Uppercase letter
            </div>
            <div className={`checklist-item ${hasLower ? 'met' : ''}`}>
              {hasLower ? <Check size={14} /> : <X size={14} />} Lowercase letter
            </div>
            <div className={`checklist-item ${hasNumber ? 'met' : ''}`}>
              {hasNumber ? <Check size={14} /> : <X size={14} />} Numeric digit
            </div>
            {confirmPassword && (
              <div className={`checklist-item ${isMatch ? 'met' : ''}`}>
                {isMatch ? <Check size={14} /> : <X size={14} />} Passwords match
              </div>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block btn-lg"
            disabled={loading}
            style={{ marginTop: '1rem' }}
          >
            {loading ? (
              <span className="btn-loading-flex">
                <span className="btn-spinner" /> Updating Password...
              </span>
            ) : (
              <span className="btn-flex">
                <KeyRound size={18} /> Confirm &amp; Save Password
              </span>
            )}
          </button>

          <div className="auth-form-footer">
            <Link to="/login" className="auth-link-primary">
              &larr; Back to Login
            </Link>
          </div>
        </form>
      )}
    </AuthLayout>
  );
};

export default ResetPassword;
