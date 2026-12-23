import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Star, ExternalLink, Send, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import ReviewCard from '../components/ReviewCard';

export default function Reviews() {
  const { isAuthenticated } = useAuth();
  const { settings } = useSettings();
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(0);
  const [loading, setLoading] = useState(true);

  const [rating, setRating] = useState(5);
  const [roomCategory, setRoomCategory] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    api
      .get('/reviews')
      .then((r) => {
        setReviews(r.data.reviews || []);
        setAvgRating(r.data.averageRating || 0);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const { data } = await api.post('/reviews', { rating, comment, roomCategory });
      setFeedback({ type: 'success', message: data.message });
      setComment('');
      setRating(5);
      setRoomCategory('');
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Verified Impressions</span>
          <h1>
            Guest <span className="gold-text">Reviews</span>
          </h1>
          <p>
            Every review published here is submitted by an authenticated guest and approved by our
            management team. No fake reviews — ever.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {/* Summary Bar */}
          <div
            className="glass-card"
            style={{
              padding: 24,
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 18,
              marginBottom: 42,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', color: 'var(--gold-light)', lineHeight: 1 }}>
                {reviews.length > 0 ? avgRating.toFixed(1) : '—'}
              </div>
              <div>
                <div style={{ display: 'flex', gap: 4 }}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      size={18}
                      fill={n <= Math.round(avgRating) ? '#D4AF37' : 'transparent'}
                      color="#D4AF37"
                    />
                  ))}
                </div>
                <small style={{ color: 'var(--sand-muted)' }}>
                  Based on {reviews.length} approved guest review{reviews.length !== 1 ? 's' : ''}
                </small>
              </div>
            </div>

            <a
              href={settings.googleReviewUrl || 'https://www.google.com'}
              target="_blank"
              rel="noreferrer"
              className="btn btn-gold"
            >
              Read / Leave Google Review <ExternalLink size={15} />
            </a>
          </div>

          <div className="grid-2" style={{ gridTemplateColumns: '1.25fr 0.75fr', gap: 32, alignItems: 'start' }}>
            <div>
              {loading ? (
                <div className="grid-2">
                  {[1, 2].map((i) => <div key={i} className="skeleton" style={{ height: 180 }} />)}
                </div>
              ) : reviews.length === 0 ? (
                <div className="glass-card" style={{ padding: 48, textAlign: 'center' }}>
                  <p style={{ color: 'var(--sand-muted)', fontSize: '0.96rem' }}>
                    No approved reviews yet. Share your genuine experience after staying at MAHALAKSHMI!
                  </p>
                </div>
              ) : (
                <div className="grid-2" style={{ gap: 20 }}>
                  {reviews.map((rev) => (
                    <ReviewCard key={rev._id} review={rev} />
                  ))}
                </div>
              )}
            </div>

            {/* Submit Review Form */}
            <div className="luxury-card" style={{ padding: 28 }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', color: 'var(--gold-light)', marginBottom: 14 }}>
                Share Your Experience
              </h3>
              {!isAuthenticated ? (
                <div>
                  <p style={{ color: 'var(--sand-muted)', fontSize: '0.9rem', marginBottom: 18 }}>
                    Please log in to submit a verified guest review. All reviews undergo admin approval before display.
                  </p>
                  <Link to="/login" className="btn btn-gold" style={{ width: '100%' }}>
                    Login to Submit Review
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {feedback && (
                    <div className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-error'}`}>
                      {feedback.type === 'success' && <CheckCircle2 size={16} />}
                      <span>{feedback.message}</span>
                    </div>
                  )}

                  <div className="form-group">
                    <label className="form-label">Your Rating</label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setRating(n)}
                          aria-label={`${n} Stars`}
                          style={{ padding: 4 }}
                        >
                          <Star
                            size={26}
                            fill={n <= rating ? '#D4AF37' : 'transparent'}
                            color={n <= rating ? '#D4AF37' : '#55493a'}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Room Category (Optional)</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g., Luxury Suite"
                      value={roomCategory}
                      onChange={(e) => setRoomCategory(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Your Review *</label>
                    <textarea
                      className="form-control"
                      required
                      minLength={5}
                      placeholder="Tell us about your hospitality, comfort, and dining experience..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                    />
                  </div>

                  <button type="submit" disabled={submitting} className="btn btn-gold">
                    <Send size={15} /> {submitting ? 'Submitting…' : 'Submit for Approval'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
