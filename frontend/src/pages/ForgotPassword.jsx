import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Mail, Lock, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { authService } from '../services/authService';
import Logo from '../components/Logo';

export default function ForgotPassword() {
  const { token } = useParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleRequest = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    try {
      const data = await authService.forgotPassword(email);
      setFeedback({ type: 'success', message: data.message, devUrl: data.devResetUrl });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    try {
      const data = await authService.resetPassword(token, password);
      setFeedback({ type: 'success', message: data.message });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '120px 20px 60px' }}>
      <div className="luxury-card" style={{ width: '100%', maxWidth: 440, padding: 36 }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 14 }}>
            <Logo compact size={36} />
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
            {token ? 'Set New Password' : 'Forgot Password'}
          </h1>
        </div>

        {feedback && (
          <div className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-error'}`} style={{ marginBottom: 16 }}>
            {feedback.type === 'success' && <CheckCircle2 size={16} />}
            <div>
              {feedback.message}
              {feedback.devUrl && (
                <div style={{ marginTop: 8 }}>
                  <Link to={new URL(feedback.devUrl).pathname} style={{ textDecoration: 'underline', color: '#fff' }}>
                    Dev Reset Link →
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}

        {token ? (
          <form onSubmit={handleReset} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group">
              <label className="form-label"><Lock size={12} /> New Password</label>
              <input type="password" className="form-control" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <button type="submit" disabled={loading} className="btn btn-gold">
              {loading ? 'Updating…' : 'Reset Password'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRequest} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group">
              <label className="form-label"><Mail size={12} /> Registered Email</label>
              <input type="email" className="form-control" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <button type="submit" disabled={loading} className="btn btn-gold">
              {loading ? 'Sending…' : 'Send Reset Link'}
            </button>
          </form>
        )}

        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <Link to="/login" style={{ fontSize: '0.84rem', color: 'var(--gold-light)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <ArrowLeft size={14} /> Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
