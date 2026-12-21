import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import BrandMark from '../components/BrandMark';

const DEMO_EMAIL = 'admin@gmail.com';
const DEMO_PASSWORD = 'admin123';

export default function Login({ onLogin, notify }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [errors, setErrors] = useState({});

  const completeLogin = () => {
    onLogin({
      name: 'StockPilot Admin',
      email: DEMO_EMAIL,
      role: 'Administrator',
      signedInAt: new Date().toISOString()
    });
    notify('Welcome to StockPilot! Signed in as Administrator.', 'success');
    navigate('/dashboard', { replace: true });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!email.trim()) next.email = 'Email address is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!password.trim()) next.password = 'Password is required.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    if (email.trim().toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD) {
      completeLogin();
    } else {
      setErrors({ general: 'Invalid credentials. Use admin@gmail.com / admin123.' });
      notify('Incorrect email or password.', 'error');
    }
  };

  return (
    <div className="auth-screen">
      <section className="auth-showcase">
        <div className="auth-orb one" />
        <div className="auth-orb two" />

        <div className="sp-brand" style={{ position: 'relative', zIndex: 1 }}>
          <span className="sp-brand-icon">
            <BrandMark size={24} />
          </span>
          <span className="sp-brand-text">
            <span className="sp-brand-name" style={{ fontSize: 19 }}>
              StockPilot
            </span>
            <span className="sp-brand-tag">Smart Stock Management</span>
          </span>
        </div>

        <div className="auth-hero-copy">
          <div className="auth-pill">
            <Zap size={13} />
            <span>Next-Gen SaaS Inventory Platform</span>
          </div>
          <h1>
            Pilot your inventory with <span>real-time clarity</span>.
          </h1>
          <p>
            One unified command center for tracking SKUs, automating purchase order receiving,
            guarding against negative stock, and turning movement data into exportable insights.
          </p>

          <div className="auth-metric-strip">
            <div className="auth-metric-tile">
              <strong>10</strong>
              <span>Smart Modules</span>
            </div>
            <div className="auth-metric-tile">
              <strong>100%</strong>
              <span>Local Persistence</span>
            </div>
            <div className="auth-metric-tile">
              <strong>CSV</strong>
              <span>Instant Reports</span>
            </div>
          </div>
        </div>

        <div style={{ fontSize: 12.5, color: '#94a3b8', position: 'relative', zIndex: 1 }}>
          StockPilot &copy; {new Date().getFullYear()} &bull; Frontend Edition (React + Vite)
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <h2>Welcome back</h2>
          <p className="auth-card-sub">Sign in to your StockPilot admin workspace.</p>

          {errors.general && <div className="inline-error">{errors.general}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="sp-email" className="field-label">
                Email Address <span className="req">*</span>
              </label>
              <div className="input-icon-wrap left">
                <span className="input-icon-left">
                  <Mail size={16} />
                </span>
                <input
                  id="sp-email"
                  type="email"
                  className={`input ${errors.email ? 'invalid' : ''}`}
                  placeholder="admin@gmail.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrors((p) => ({ ...p, email: '', general: '' }));
                  }}
                />
              </div>
              {errors.email && <span className="field-err">{errors.email}</span>}
            </div>

            <div className="field">
              <label htmlFor="sp-password" className="field-label">
                Password <span className="req">*</span>
              </label>
              <div className="input-icon-wrap left right">
                <span className="input-icon-left">
                  <Lock size={16} />
                </span>
                <input
                  id="sp-password"
                  type={showPwd ? 'text' : 'password'}
                  className={`input ${errors.password ? 'invalid' : ''}`}
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrors((p) => ({ ...p, password: '', general: '' }));
                  }}
                />
                <button
                  type="button"
                  className="input-eye-btn"
                  onClick={() => setShowPwd((v) => !v)}
                  aria-label={showPwd ? 'Hide password' : 'Show password'}
                >
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <span className="field-err">{errors.password}</span>}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '11px 16px', marginTop: 6 }}
            >
              <ShieldCheck size={17} />
              <span>Sign In to StockPilot</span>
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              style={{ width: '100%', padding: '10px 16px', marginTop: 10 }}
              onClick={completeLogin}
            >
              <Sparkles size={16} />
              <span>Quick Demo Login</span>
            </button>
          </form>

          <div className="auth-demo-box">
            <strong>Demo Admin Credentials</strong>
            <div>Email: admin@gmail.com</div>
            <div>Password: admin123</div>
          </div>
        </div>
      </section>
    </div>
  );
}
