import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import AuthLayout from '../../components/auth/AuthLayout';
import PasswordInput from '../../components/auth/PasswordInput';
import { LogIn, ArrowRight } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname;

  // Restore remembered email on mount
  useEffect(() => {
    const savedEmail = localStorage.getItem('eventsphere_remember_email');
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (rememberMe) {
      localStorage.setItem('eventsphere_remember_email', email);
    } else {
      localStorage.removeItem('eventsphere_remember_email');
    }

    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      showToast(`Welcome back, ${res.user.name}!`, 'success');

      if (from) {
        navigate(from, { replace: true });
      } else {
        const roleRoutes = {
          admin: '/admin/dashboard',
          organizer: '/organizer/dashboard',
          exhibitor: '/exhibitor/dashboard',
          attendee: '/attendee/dashboard',
        };
        navigate(roleRoutes[res.user.role] || '/attendee/dashboard', { replace: true });
      }
    } else {
      showToast(res.message || 'Login failed. Please check your credentials.', 'error');
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to your EventSphere account to continue."
      badgeText="ACCOUNT ACCESS"
    >
      <style>{`
        .enhanced-form {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }

        .input-group-enhanced {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
        }

        .input-label-enhanced {
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--text);
          letter-spacing: -0.01em;
        }

        .form-input-enhanced {
          width: 100%;
          padding: 0.75rem 1rem;
          border-radius: 0.625rem;
          border: 1.5px solid var(--border);
          background-color: var(--surface-2);
          font-size: 0.95rem;
          color: var(--text);
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          outline: none;
        }

        .form-input-enhanced:focus {
          background-color: var(--surface);
          border-color: var(--primary-text);
          box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.12);
        }

        .forgot-link {
          font-size: 0.8125rem;
          color: var(--primary-text);
          font-weight: 500;
          text-decoration: none;
          transition: color 0.15s ease;
        }

        .forgot-link:hover {
          color: var(--primary-text);
          text-decoration: underline;
        }

        .checkbox-wrapper {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          cursor: pointer;
          user-select: none;
        }

        .custom-checkbox {
          width: 1.125rem;
          height: 1.125rem;
          border-radius: 0.375rem;
          accent-color: var(--primary-text);
          cursor: pointer;
        }

        .checkbox-text {
          font-size: 0.875rem;
          color: var(--text-soft);
          font-weight: 500;
        }

        .btn-submit-enhanced {
          width: 100%;
          padding: 0.85rem 1.25rem;
          border-radius: 0.625rem;
          border: none;
          background: linear-gradient(135deg, var(--primary-text) 0%, var(--primary-text) 100%);
          color: #ffffff;
          font-size: 0.975rem;
          font-weight: 600;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(99, 102, 241, 0.25);
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          margin-top: 0.5rem;
        }

        .btn-submit-enhanced:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 6px 16px rgba(99, 102, 241, 0.35);
          background: linear-gradient(135deg, var(--primary-text) 0%, var(--primary-text) 100%);
        }

        .btn-submit-enhanced:active:not(:disabled) {
          transform: translateY(0);
        }

        .btn-submit-enhanced:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .footer-enhanced {
          margin-top: 1.75rem;
          text-align: center;
          font-size: 0.875rem;
          color: var(--text-muted);
          border-top: 1px solid var(--border);
          padding-top: 1.25rem;
        }

        .register-link {
          color: var(--primary-text);
          font-weight: 600;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          transition: gap 0.2s ease;
        }

        .register-link:hover {
          color: var(--primary-text);
          gap: 0.4rem;
        }
      `}</style>

      <form onSubmit={handleSubmit} className="enhanced-form">
        {/* Email Input */}
        <div className="input-group-enhanced">
          <label className="input-label-enhanced" htmlFor="login-email">
            Email address
          </label>
          <input
            id="login-email"
            type="email"
            className="form-input-enhanced"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            required
            autoComplete="email"
          />
        </div>

        {/* Password Input */}
        <div className="input-group-enhanced">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label className="input-label-enhanced" htmlFor="login-password">
              Password
            </label>
            <Link to="/forgot-password" className="forgot-link">
              Forgot password?
            </Link>
          </div>
          <PasswordInput
            id="login-password"
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
            autoComplete="current-password"
          />
        </div>

        {/* Remember Me Checkbox */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <label className="checkbox-wrapper">
            <input
              type="checkbox"
              className="custom-checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span className="checkbox-text">Remember my email</span>
          </label>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="btn-submit-enhanced"
          disabled={loading}
        >
          {loading ? (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <span className="btn-spinner" /> Authenticating...
            </span>
          ) : (
            <>
              <LogIn size={18} /> Sign In to EventSphere
            </>
          )}
        </button>
      </form>

      {/* Footer */}
      <div className="footer-enhanced">
        Don't have an account yet?{' '}
        <Link to="/register" className="register-link">
          Register here <ArrowRight size={14} />
        </Link>
      </div>
    </AuthLayout>
  );
};

export default Login;