import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Tag, CheckCircle2, Calendar, ArrowRight } from 'lucide-react';
import api from '../services/api';
import { useSettings } from '../context/SettingsContext';
import { formatCurrency, formatDate } from '../utils/format';

export default function Offers() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const { settings } = useSettings();
  const symbol = settings.taxConfiguration?.currencySymbol || '₹';

  useEffect(() => {
    api
      .get('/packages')
      .then((r) => setPackages(r.data.packages || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Curated Escapes</span>
          <h1>
            Special <span className="gold-text">Packages &amp; Offers</span>
          </h1>
          <p>
            Handcrafted royal packages for couples, families, honeymooners, corporate guests, and
            extended stays — all dynamically managed in our system.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {settings.taxConfiguration?.activePromoCode && (
            <div
              className="glass-card"
              style={{
                padding: '18px 26px',
                marginBottom: 38,
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 14,
                borderColor: 'var(--border-gold-strong)',
              }}
            >
              <div>
                <span className="badge badge-gold" style={{ marginBottom: 6 }}>
                  <Tag size={11} /> Active Promo Code
                </span>
                <p style={{ color: 'var(--ivory-soft)' }}>
                  Use code <strong style={{ color: 'var(--gold-light)', letterSpacing: '0.12em' }}>{settings.taxConfiguration.activePromoCode}</strong> during booking for{' '}
                  <strong>{settings.taxConfiguration.activePromoDiscountPercent}% off</strong> your stay!
                </p>
              </div>
              <Link to="/booking" className="btn btn-gold btn-sm">
                Apply on Booking <ArrowRight size={14} />
              </Link>
            </div>
          )}

          {loading ? (
            <div className="grid-3">
              {[1, 2, 3].map((i) => <div key={i} className="skeleton" style={{ height: 420 }} />)}
            </div>
          ) : (
            <div className="grid-3">
              {packages.map((pkg) => (
                <article key={pkg._id} className="luxury-card" style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ height: 220, position: 'relative', overflow: 'hidden' }}>
                    <img
                      src={pkg.image || '/images/rooms/luxury-suite.jpg'}
                      alt={pkg.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    {pkg.discount > 0 && (
                      <span className="badge badge-gold" style={{ position: 'absolute', top: 14, right: 14 }}>
                        <Tag size={11} /> {pkg.discount}% OFF
                      </span>
                    )}
                    <span
                      style={{
                        position: 'absolute',
                        bottom: 12,
                        left: 14,
                        fontSize: '0.7rem',
                        letterSpacing: '0.14em',
                        textTransform: 'uppercase',
                        padding: '4px 10px',
                        borderRadius: 99,
                        background: 'rgba(10,9,8,0.8)',
                        color: 'var(--gold-light)',
                      }}
                    >
                      {pkg.duration}
                    </span>
                  </div>
                  <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14, flex: 1 }}>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem' }}>{pkg.name}</h3>
                    <p style={{ color: 'var(--sand-muted)', fontSize: '0.88rem', lineHeight: 1.65 }}>
                      {pkg.description}
                    </p>
                    <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.84rem' }}>
                      {(pkg.facilities || []).map((f) => (
                        <li key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--ivory-soft)' }}>
                          <CheckCircle2 size={14} color="#D4AF37" /> {f}
                        </li>
                      ))}
                    </ul>
                    {pkg.validity?.end && (
                      <small style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--sand-muted)' }}>
                        <Calendar size={12} /> Valid until {formatDate(pkg.validity.end)}
                      </small>
                    )}
                    <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid var(--border-subtle)' }}>
                      <div>
                        <small style={{ display: 'block', fontSize: '0.7rem', color: 'var(--sand-muted)' }}>Starting From</small>
                        <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', color: 'var(--gold-light)' }}>
                          {formatCurrency(pkg.price, symbol)}
                        </strong>
                      </div>
                      <Link to={`/booking?packageId=${pkg._id}`} className="btn btn-gold btn-sm">
                        Book Package
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
