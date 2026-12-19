import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../../api';
import { useToast } from '../../context/ToastContext';
import AuthLayout from '../../components/auth/AuthLayout';
import PasswordInput from '../../components/auth/PasswordInput';
import OTPInput from '../../components/auth/OTPInput';
import {
  Mail,
  KeyRound,
  ShieldCheck,
  CheckCircle,
  ArrowRight,
  RotateCcw,
  Check,
  X,
} from 'lucide-react';

const STEP_TITLES = {
  1: {
    title: 'Forgot your password?',
    subtitle: 'Enter your verified account email to receive a 6-digit reset code.',
  },
  2: {
    title: 'Enter Verification Code',
    subtitle: 'We sent a 6-digit security OTP to your email inbox.',
  },
  3: {
    title: 'Create New Password',
    subtitle: 'Choose a strong, complex password to secure your account.',
  },
  4: {
    title: 'Password Reset Successful!',
    subtitle: 'Your credentials have been securely updated. You can now log in.',
  },
};

const ForgotPassword = () => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [timerSeconds, setTimerSeconds] = useState(60);
  const [canResend, setCanResend] = useState(false);

  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    let interval = null;
    if (step === 2 && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0) {
      setCanResend(true);
      if (interval) clearInterval(interval);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [step, timerSeconds]);

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // STEP 1: Request Code
  const handleRequestCode = async (e) => {
    e.preventDefault();
    if (!email) {
      showToast('Please enter your registered email address.', 'warning');
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.forgotPassword(email);
      showToast(
        res.message || 'If an account exists, a 6-digit verification code has been dispatched.',
        'success'
      );

      setStep(2);
      setTimerSeconds(60);
      setCanResend(false);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to dispatch verification code.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP Handler
  const handleResendCode = async () => {
    if (!canResend || loading) return;
    setLoading(true);
    try {
      await authApi.forgotPassword(email);
      showToast('A new 6-digit code has been dispatched to your email.', 'success');
      
      setTimerSeconds(60);
      setCanResend(false);
      setOtpCode('');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to resend code.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // STEP 2: Verify Code
  const handleVerifyCode = async (e) => {
    e.preventDefault();
    if (otpCode.length !== 6) {
      showToast('Please enter the complete 6-digit verification code.', 'warning');
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.verifyResetCode(email, otpCode);
      if (res.resetToken) {
        setResetToken(res.resetToken);
        showToast('Verification code confirmed! Set your new password.', 'success');
        setStep(3);
      } else {
        showToast('Invalid response from server.', 'error');
      }
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Invalid or expired verification code. Please check and retry.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  const hasMinLength = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const isMatch = Boolean(password && password === confirmPassword);
  const isFormValid = hasMinLength && hasUpper && hasLower && hasNumber && isMatch;

  const passedCriteria = [hasMinLength, hasUpper, hasLower, hasNumber].filter(Boolean).length;
  
  const getStrengthMeta = () => {
    if (!password) return { label: '', color: 'var(--border)', width: '0%' };
    if (passedCriteria <= 1) return { label: 'Weak', color: 'var(--danger-text)', width: '25%' };
    if (passedCriteria === 2) return { label: 'Fair', color: '#f59e0b', width: '50%' };
    if (passedCriteria === 3) return { label: 'Good', color: '#06b6d4', width: '75%' };
    return { label: 'Strong', color: 'var(--success-text)', width: '100%' };
  };
  
  const strength = getStrengthMeta();

  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (!isFormValid) {
      showToast('Please make sure all password criteria are met.', 'error');
      return;
    }

    setLoading(true);
    try {
      await authApi.resetPassword({
        email,
        resetToken,
        password,
      });

      showToast('Password reset successfully! Please log in with your new password.', 'success');
      setStep(4);
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Failed to reset password. Your reset session may have expired.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title={STEP_TITLES[step].title}
      subtitle={STEP_TITLES[step].subtitle}
      badgeText="SECURITY RECOVERY"
    >
      <div className="wizard-step-progress" aria-label="Password Reset Progress">
        {[1, 2, 3, 4].map((s) => (
          <div key={s} className="wizard-step-wrapper">
            <div
              className={`wizard-step-circle ${
                step > s ? 'completed' : step === s ? 'active' : 'upcoming'
              }`}
            >
              {step > s ? <Check size={14} /> : s}
            </div>
            {s < 4 && (
              <div className={`wizard-step-line ${step > s ? 'completed' : ''}`} />
            )}
          </div>
        ))}
      </div>

      {step === 1 && (
        <form onSubmit={handleRequestCode} className="auth-form-content">
          <div className="form-group">
            <label className="form-label" htmlFor="forgot-email">
              Registered Account Email
            </label>
            <div className="form-input-with-icon">
              <Mail size={18} className="input-leading-icon" />
              <input
                id="forgot-email"
                type="email"
                className="form-input has-leading-icon"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                required
                autoFocus
                autoComplete="email"
              />
            </div>
            <span className="form-input-hint">
              We'll send a 6-digit one-time verification code to this address.
            </span>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block btn-lg"
            disabled={loading || !email}
            style={{ marginTop: '0.75rem' }}
          >
            {loading ? (
              <span className="btn-loading-flex">
                <span className="btn-spinner" /> Dispatching Code...
              </span>
            ) : (
              <span className="btn-flex">
                Send Verification Code <ArrowRight size={18} />
              </span>
            )}
          </button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={handleVerifyCode} className="auth-form-content">
          <div className="otp-card-instruction">
            <p>
              We sent a 6-digit verification code to <strong>{email}</strong>.
            </p>
            <p className="otp-sub-instruction">
              Check your inbox and enter the code below.
            </p>
          </div>

          <div className="form-group text-center">
            <OTPInput
              value={otpCode}
              onChange={setOtpCode}
              length={6}
              disabled={loading}
              autoFocus
            />
          </div>

          <div className="otp-resend-row">
            {canResend ? (
              <button
                type="button"
                onClick={handleResendCode}
                className="btn btn-secondary btn-sm"
                disabled={loading}
              >
                <RotateCcw size={14} /> Resend Code
              </button>
            ) : (
              <span className="otp-countdown-text">
                Resend code in <strong>{formatTimer(timerSeconds)}</strong>
              </span>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block btn-lg"
            disabled={loading || otpCode.length !== 6}
            style={{ marginTop: '1rem' }}
          >
            {loading ? (
              <span className="btn-loading-flex">
                <span className="btn-spinner" /> Validating Code...
              </span>
            ) : (
              <span className="btn-flex">
                <ShieldCheck size={18} /> Verify Code &amp; Continue
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setStep(1)}
            className="btn btn-outline btn-block btn-sm"
            style={{ marginTop: '0.75rem' }}
          >
            Change Email Address
          </button>
        </form>
      )}

      {step === 3 && (
        <form onSubmit={handleResetPassword} className="auth-form-content">
          <div className="form-group">
            <label className="form-label" htmlFor="new-password">
              New Password *
            </label>
            <PasswordInput
              id="new-password"
              name="newPassword"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter new password"
              required
              autoFocus
              autoComplete="new-password"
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
            <label className="form-label" htmlFor="confirm-new-password">
              Confirm New Password *
            </label>
            <PasswordInput
              id="confirm-new-password"
              name="confirmNewPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              required
              autoComplete="new-password"
            />
          </div>

          <div className="password-checklist">
            <div className={`checklist-item ${hasMinLength ? 'met' : ''}`}>
              {hasMinLength ? <Check size={14} /> : <X size={14} />} At least 8 characters
            </div>
            <div className={`checklist-item ${hasUpper ? 'met' : ''}`}>
              {hasUpper ? <Check size={14} /> : <X size={14} />} One uppercase letter
            </div>
            <div className={`checklist-item ${hasLower ? 'met' : ''}`}>
              {hasLower ? <Check size={14} /> : <X size={14} />} One lowercase letter
            </div>
            <div className={`checklist-item ${hasNumber ? 'met' : ''}`}>
              {hasNumber ? <Check size={14} /> : <X size={14} />} One numeric digit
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
            disabled={loading || !isFormValid}
            style={{ marginTop: '1rem' }}
          >
            {loading ? (
              <span className="btn-loading-flex">
                <span className="btn-spinner" /> Updating Password...
              </span>
            ) : (
              <span className="btn-flex">
                <KeyRound size={18} /> Update Password
              </span>
            )}
          </button>
        </form>
      )}

      {step === 4 && (
        <div className="auth-success-view">
          <div className="auth-success-icon-badge">
            <CheckCircle size={48} className="text-success" />
          </div>
          <h3 className="auth-success-title">Password Reset Complete!</h3>
          <p className="auth-success-description">
            Your EventSphere password has been successfully updated. You can now login with your new credentials.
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
      )}

      {step < 4 && (
        <div className="auth-form-footer">
          Remember your password?{' '}
          <Link to="/login" className="auth-link-primary">
            Back to Login
          </Link>
        </div>
      )}
    </AuthLayout>
  );
};

export default ForgotPassword;