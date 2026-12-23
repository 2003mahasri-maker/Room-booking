import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Star, ExternalLink, Sparkles, Tag, ShieldCheck, Award, Clock } from 'lucide-react';
import HeroSection from '../components/HeroSection';
import RoomCard from '../components/RoomCard';
import ReviewCard from '../components/ReviewCard';
import IconMapper from '../components/IconMapper';
import { RoomCardSkeleton } from '../components/Skeleton';
import { roomService } from '../services/roomService';
import { useSettings } from '../context/SettingsContext';
import api from '../services/api';
import { formatCurrency } from '../utils/format';

export default function Home() {
  const { settings } = useSettings();
  const [rooms, setRooms] = useState([]);
  const [services, setServices] = useState([]);
  const [packages, setPackages] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      roomService.getRooms({ sort: 'recommended' }).catch(() => ({ rooms: [] })),
      api.get('/services').then((r) => r.data).catch(() => ({ services: [] })),
      api.get('/packages').then((r) => r.data).catch(() => ({ packages: [] })),
      api.get('/gallery').then((r) => r.data).catch(() => ({ items: [] })),
      api.get('/reviews').then((r) => r.data).catch(() => ({ reviews: [] })),
    ]).then(([rData, sData, pData, gData, revData]) => {
      setRooms((rData.rooms || []).slice(0, 6));
      setServices(sData.services || []);
      setPackages((pData.packages || []).slice(0, 3));
      setGallery((gData.items || []).slice(0, 6));
      setReviews((revData.reviews || []).slice(0, 3));
      setLoading(false);
    });
  }, []);

  const enabledFacilities = (settings.facilities || []).filter((f) => f.enabled !== false);
  const symbol = settings.taxConfiguration?.currencySymbol || '₹';

  return (
    <div>
      <HeroSection />

      {/* Featured Rooms & Suites */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">Royal Accommodations</span>
            <h2 className="section-title">
              Curated <span className="gold-text">Rooms &amp; Suites</span>
            </h2>
            <p className="section-subtitle">
              From airy Non-AC heritage rooms to opulent chandelier-lit suites — every rate and
              availability is dynamically fetched from our reservation system.
            </p>
          </div>

          <div className="grid-3">
            {loading
              ? [1, 2, 3].map((i) => <RoomCardSkeleton key={i} />)
              : rooms.map((room) => <RoomCard key={room._id} room={room} />)}
          </div>

          <div style={{ textAlign: 'center', marginTop: 42 }}>
            <Link to="/rooms" className="btn btn-outline btn-lg">
              Explore All 9 Room Categories <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* About MAHALAKSHMI Preview */}
      <section className="section" style={{ background: 'linear-gradient(180deg, rgba(22,16,12,0.5) 0%, rgba(10,9,8,0.85) 100%)', borderTop: '1px solid var(--border-subtle)', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div className="grid-2" style={{ alignItems: 'center', gap: 48 }}>
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              style={{ position: 'relative' }}
            >
              <img
                src="/images/hotel/hotel-exterior.jpg"
                alt="MAHALAKSHMI Luxury Hotel Exterior"
                style={{
                  borderRadius: 22,
                  border: '1.5px solid var(--border-gold-strong)',
                  boxShadow: 'var(--shadow-deep)',
                  width: '100%',
                  height: 440,
                  objectFit: 'cover',
                }}
              />
              <div
                className="glass-card"
                style={{
                  position: 'absolute',
                  bottom: -20,
                  right: 24,
                  padding: '16px 24px',
                  border: '1px solid var(--border-gold-strong)',
                }}
              >
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.7rem', color: 'var(--gold-light)', lineHeight: 1 }}>
                  5-Star
                </div>
                <small style={{ color: 'var(--sand-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', fontSize: '0.7rem' }}>
                  Royal Hospitality
                </small>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
            >
              <span className="eyebrow" style={{ justifyContent: 'flex-start' }}>Our Heritage</span>
              <h2 className="section-title" style={{ textAlign: 'left' }}>
                About <span className="gold-text">MAHALAKSHMI</span>
              </h2>
              <p style={{ color: 'var(--ivory-soft)', lineHeight: 1.85, marginBottom: 18 }}>
                Conceived as a sanctuary of regal calm and warm Indian hospitality, MAHALAKSHMI
                welcomes leisure travelers, families, couples, and global executives to an
                unforgettable stay. Every corner blends dark walnut craft, champagne-gold lighting,
                and intuitive modern comfort.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, margin: '26px 0' }}>
                {[
                  { icon: Award, label: '9 Room Categories' },
                  { icon: ShieldCheck, label: '24/7 Security' },
                  { icon: Clock, label: 'Round-the-Clock Care' },
                ].map(({ icon: Icon, label }) => (
                  <div
                    key={label}
                    style={{
                      padding: 14,
                      borderRadius: 12,
                      background: 'rgba(212,175,55,0.06)',
                      border: '1px solid var(--border-gold)',
                      textAlign: 'center',
                    }}
                  >
                    <Icon size={20} color="#D4AF37" style={{ margin: '0 auto 6px' }} />
                    <div style={{ fontSize: '0.78rem', color: 'var(--ivory-soft)' }}>{label}</div>
                  </div>
                ))}
              </div>
              <Link to="/about" className="btn btn-gold">
                Discover Our Story <ArrowRight size={16} />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Hotel Facilities */}
      <section className="section" id="facilities">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">Curated Comforts</span>
            <h2 className="section-title">
              Hotel <span className="gold-text">Facilities &amp; Benefits</span>
            </h2>
            <p className="section-subtitle">
              Displaying only verified amenities actively offered by MAHALAKSHMI and managed live
              from the Admin Dashboard.
            </p>
          </div>

          <div className="grid-3">
            {enabledFacilities.slice(0, 9).map((fac, idx) => (
              <motion.div
                key={fac.name}
                className="luxury-card"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ delay: idx * 0.04 }}
                style={{ display: 'flex', flexDirection: 'column' }}
              >
                <div style={{ height: 155, overflow: 'hidden', position: 'relative' }}>
                  <img
                    src={fac.image || '/images/hotel/hero-lobby.jpg'}
                    alt={fac.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 35%, rgba(10,9,8,0.88) 100%)' }} />
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 12,
                      left: 16,
                      width: 38,
                      height: 38,
                      borderRadius: 10,
                      background: 'rgba(212,175,55,0.2)',
                      border: '1px solid var(--border-gold-strong)',
                      display: 'grid',
                      placeItems: 'center',
                      color: 'var(--gold-light)',
                    }}
                  >
                    <IconMapper name={fac.icon} size={18} />
                  </div>
                </div>
                <div style={{ padding: 18 }}>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.02rem', color: 'var(--warm-ivory)', marginBottom: 6 }}>
                    {fac.name}
                  </h3>
                  <p style={{ fontSize: '0.84rem', color: 'var(--sand-muted)', lineHeight: 1.6 }}>
                    {fac.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Additional Services */}
      <section className="section" id="services" style={{ background: 'rgba(22,16,12,0.42)', borderTop: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">Bespoke Hospitality</span>
            <h2 className="section-title">
              Additional <span className="gold-text">Hotel Services</span>
            </h2>
            <p className="section-subtitle">
              Tailor every detail of your stay with configurable dining, airport transfers, spa
              curations, and exclusive guest packages.
            </p>
          </div>
          <div className="grid-4">
            {services.slice(0, 8).map((svc) => (
              <div key={svc._id} className="glass-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 12,
                    background: 'var(--gold-gradient-soft)',
                    border: '1px solid var(--border-gold)',
                    display: 'grid',
                    placeItems: 'center',
                    color: 'var(--champagne-gold)',
                  }}
                >
                  <IconMapper name={svc.icon} size={19} />
                </div>
                <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: 'var(--warm-ivory)' }}>
                  {svc.name}
                </h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--sand-muted)', flex: 1 }}>
                  {svc.description}
                </p>
                <div style={{ color: 'var(--gold-light)', fontWeight: 600, fontSize: '0.9rem' }}>
                  {formatCurrency(svc.price, symbol)}{' '}
                  <small style={{ color: 'var(--sand-muted)', fontWeight: 400 }}>
                    / {svc.pricingType?.replace(/_/g, ' ')}
                  </small>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Special Packages */}
      {packages.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-header">
              <span className="eyebrow">Exclusive Privileges</span>
              <h2 className="section-title">
                Signature <span className="gold-text">Packages &amp; Offers</span>
              </h2>
            </div>
            <div className="grid-3">
              {packages.map((pkg) => (
                <div key={pkg._id} className="luxury-card" style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ height: 210, position: 'relative', overflow: 'hidden' }}>
                    <img
                      src={pkg.image || '/images/rooms/couple-room.jpg'}
                      alt={pkg.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    {pkg.discount > 0 && (
                      <span className="badge badge-gold" style={{ position: 'absolute', top: 14, right: 14 }}>
                        <Tag size={11} /> Save {pkg.discount}%
                      </span>
                    )}
                  </div>
                  <div style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
                    <span style={{ fontSize: '0.72rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--champagne-gold)' }}>
                      {pkg.duration}
                    </span>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem' }}>{pkg.name}</h3>
                    <p style={{ fontSize: '0.86rem', color: 'var(--sand-muted)', flex: 1 }}>{pkg.description}</p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
                      <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', color: 'var(--gold-light)' }}>
                        {formatCurrency(pkg.price, symbol)}
                      </span>
                      <Link to={`/booking?packageId=${pkg._id}`} className="btn btn-gold btn-sm">
                        Book Package
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ textAlign: 'center', marginTop: 36 }}>
              <Link to="/offers" className="btn btn-outline">
                View All Offers <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Gallery Preview */}
      {gallery.length > 0 && (
        <section className="section" style={{ background: 'rgba(18,14,11,0.55)', borderTop: '1px solid var(--border-subtle)' }}>
          <div className="container">
            <div className="section-header">
              <span className="eyebrow">Visual Journey</span>
              <h2 className="section-title">
                Inside <span className="gold-text">MAHALAKSHMI</span>
              </h2>
            </div>
            <div className="grid-3" style={{ gap: 16 }}>
              {gallery.map((item) => (
                <Link
                  key={item._id}
                  to="/gallery"
                  style={{
                    position: 'relative',
                    borderRadius: 16,
                    overflow: 'hidden',
                    height: 230,
                    border: '1px solid var(--border-gold)',
                    display: 'block',
                  }}
                >
                  <img
                    src={item.mediaUrl}
                    alt={item.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s' }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(180deg, transparent 45%, rgba(10,9,8,0.88) 100%)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'flex-end',
                      padding: 16,
                    }}
                  >
                    <small style={{ color: 'var(--champagne-gold)', fontSize: '0.68rem', letterSpacing: '0.14em', textTransform: 'uppercase' }}>
                      {item.category}
                    </small>
                    <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1rem' }}>{item.title}</strong>
                  </div>
                </Link>
              ))}
            </div>
            <div style={{ textAlign: 'center', marginTop: 34 }}>
              <Link to="/gallery" className="btn btn-outline">
                Open Full Gallery &amp; Videos <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Guest Reviews */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">Guest Impressions</span>
            <h2 className="section-title">
              Authentic <span className="gold-text">Reviews</span>
            </h2>
            <p className="section-subtitle">
              We publish only genuine, verified guest reviews approved by our hospitality team.
            </p>
          </div>

          {reviews.length > 0 ? (
            <div className="grid-3">
              {reviews.map((rev) => (
                <ReviewCard key={rev._id} review={rev} />
              ))}
            </div>
          ) : (
            <div className="glass-card" style={{ padding: 36, textAlign: 'center', maxWidth: 640, margin: '0 auto' }}>
              <Sparkles size={28} color="#D4AF37" style={{ margin: '0 auto 12px' }} />
              <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 8 }}>Be the First to Share Your Stay</h3>
              <p style={{ color: 'var(--sand-muted)', marginBottom: 20 }}>
                Stay with us and share your authentic experience directly from your guest dashboard or on Google Reviews.
              </p>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap', marginTop: 34 }}>
            <Link to="/reviews" className="btn btn-outline">
              <Star size={15} /> View &amp; Write Reviews
            </Link>
            <a
              href={settings.googleReviewUrl || 'https://www.google.com'}
              target="_blank"
              rel="noreferrer"
              className="btn btn-gold"
            >
              Google Reviews <ExternalLink size={15} />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
