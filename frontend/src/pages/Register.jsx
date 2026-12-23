import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Mail, Phone, Lock, ArrowRight } from 'lucide-react';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await register({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
      });
      navigate('/dashboard');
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
          'linear-gradient(135deg, rgba(10,9,8,0.88), rgba(20,15,11,0.9)), url(/images/hotel/hero-pool.jpg) center/cover',
      }}
    >
      <motion.div
        className="luxury-card"
        style={{ width: '100%', maxWidth: 480, padding: 38 }}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 14 }}>
            <Logo compact size={38} />
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.65rem', marginBottom: 6 }}>
            Create <span className="gold-text">Account</span>
          </h1>
          <p style={{ color: 'var(--sand-muted)', fontSize: '0.88rem' }}>
            Join MAHALAKSHMI for seamless reservations and exclusive member privileges.
          </p>
        </div>

        {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label"><User size={12} /> Full Name *</label>
            <input type="text" className="form-control" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label"><Mail size={12} /> Email Address *</label>
            <input type="email" className="form-control" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label"><Phone size={12} /> Phone Number</label>
            <input type="tel" className="form-control" placeholder="+91 98765 43210" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className="grid-2" style={{ gap: 12 }}>
            <div className="form-group">
              <label className="form-label"><Lock size={12} /> Password *</label>
              <input type="password" className="form-control" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm *</label>
              <input type="password" className="form-control" required minLength={6} value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn btn-gold btn-lg" style={{ width: '100%', marginTop: 6 }}>
            {loading ? 'Creating account…' : 'Register Now'} <ArrowRight size={16} />
          </button>
        </form>

        <div className="gold-divider" />
        <p style={{ textAlign: 'center', fontSize: '0.88rem', color: 'var(--sand-muted)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--gold-light)', fontWeight: 600 }}>Sign In</Link>
        </p>
      </motion.div>
    </div>
  );
}
