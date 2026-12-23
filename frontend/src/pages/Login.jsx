import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Mail, ArrowRight } from 'lucide-react';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login(email, password);
      const from = location.state?.from;
      if (data.user?.role === 'admin') navigate('/admin');
      else navigate(from || '/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: '120px 20px 60px',
        background:
          'linear-gradient(135deg, rgba(10,9,8,0.88), rgba(20,15,11,0.9)), url(/images/hotel/hero-lobby.jpg) center/cover',
      }}
    >
      <motion.div
        className="luxury-card"
        style={{ width: '100%', maxWidth: 460, padding: 38 }}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 14 }}>
            <Logo compact size={38} />
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.65rem', marginBottom: 6 }}>
            Welcome <span className="gold-text">Back</span>
          </h1>
          <p style={{ color: 'var(--sand-muted)', fontSize: '0.88rem' }}>
            Sign in to manage your bookings, receipts, and profile.
          </p>
        </div>

        {error && <div className="alert alert-error" style={{ marginBottom: 18 }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Mail size={12} /> Email Address
            </label>
            <input
              type="email"
              className="form-control"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Lock size={12} /> Password
            </label>
            <input
              type="password"
              className="form-control"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Link to="/forgot-password" style={{ fontSize: '0.8rem', color: 'var(--gold-light)' }}>
              Forgot Password?
            </Link>
          </div>

          <button type="submit" disabled={loading} className="btn btn-gold btn-lg" style={{ width: '100%' }}>
            {loading ? 'Signing in…' : 'Sign In'} <ArrowRight size={16} />
          </button>
        </form>

        <div className="gold-divider" />

        <p style={{ textAlign: 'center', fontSize: '0.88rem', color: 'var(--sand-muted)' }}>
          New to MAHALAKSHMI?{' '}
          <Link to="/register" style={{ color: 'var(--gold-light)', fontWeight: 600 }}>
            Create an Account
          </Link>
        </p>

        <div
          style={{
            marginTop: 18,
            padding: 12,
            borderRadius: 10,
            background: 'rgba(212,175,55,0.06)',
            border: '1px solid rgba(212,175,55,0.2)',
            fontSize: '0.75rem',
            color: 'var(--sand-muted)',
            lineHeight: 1.6,
          }}
        >
          <strong style={{ color: 'var(--gold-light)' }}>Demo Access:</strong><br />
          Admin: admin@mahalakshmihotel.com / Admin@123<br />
          Guest: guest@mahalakshmihotel.com / Guest@123
        </div>
      </motion.div>
    </div>
  );
}
