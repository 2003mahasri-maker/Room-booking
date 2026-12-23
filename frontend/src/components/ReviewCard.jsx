import { Star, Quote } from 'lucide-react';
import { formatDate } from '../utils/format';

export default function ReviewCard({ review }) {
  const initials = (review.customerName || 'Guest')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="luxury-card" style={{ padding: 26, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 3 }}>
          {[1, 2, 3, 4, 5].map((n) => (
            <Star
              key={n}
              size={15}
              fill={n <= review.rating ? '#D4AF37' : 'transparent'}
              color={n <= review.rating ? '#D4AF37' : '#55493a'}
            />
          ))}
        </div>
        <Quote size={20} style={{ color: 'rgba(212,175,55,0.4)' }} />
      </div>

      <p style={{ color: 'var(--ivory-soft)', fontSize: '0.94rem', lineHeight: 1.75, flex: 1 }}>
        “{review.comment}”
      </p>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingTop: 12, borderTop: '1px solid var(--border-subtle)' }}>
        {review.profileImage ? (
          <img
            src={review.profileImage}
            alt={review.customerName}
            style={{ width: 42, height: 42, borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-gold)' }}
          />
        ) : (
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: '50%',
              background: 'var(--gold-gradient)',
              color: '#140f08',
              display: 'grid',
              placeItems: 'center',
              fontWeight: 700,
              fontSize: '0.85rem',
            }}
          >
            {initials}
          </div>
        )}
        <div>
          <div style={{ fontWeight: 600, color: 'var(--warm-ivory)', fontSize: '0.9rem' }}>
            {review.customerName}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--sand-muted)' }}>
            {review.roomCategory ? `${review.roomCategory} · ` : ''}
            {formatDate(review.createdAt)}
          </div>
        </div>
      </div>
    </div>
  );
}
