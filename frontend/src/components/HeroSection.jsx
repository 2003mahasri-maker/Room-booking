import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  MessageCircle,
  Sparkles,
  ArrowRight,
  CalendarCheck2,
  BadgeCheck,
} from 'lucide-react';
import BookingSearch from './BookingSearch';
import { useSettings } from '../context/SettingsContext';
import { buildWhatsAppUrl } from '../utils/format';
import './HeroSection.css';

const heroSlides = [
  { image: '/images/hotel/hero-suite.jpg', label: 'Presidential Royal Suite' },
  { image: '/images/hotel/hero-lobby.jpg', label: 'Grand Chandelier Atrium' },
  { image: '/images/hotel/hero-pool.jpg', label: 'Twilight Infinity Pool' },
  { image: '/images/hotel/hotel-exterior.jpg', label: 'MAHALAKSHMI Heritage Estate' },
];

const animatedTextLines = [
  'Welcome to MAHALAKSHMI',
  'Experience Luxury. Enjoy Comfort. Create Memories.',
  'Your Perfect Stay Begins Here.',
];

function LetterReveal({ text, className = '', delayStart = 0 }) {
  return (
    <span className={className} aria-label={text}>
      {Array.from(text).map((char, idx) => (
        <motion.span
          key={`${char}-${idx}`}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.42,
            delay: delayStart + idx * 0.028,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{ display: 'inline-block', whiteSpace: char === ' ' ? 'pre' : 'normal' }}
        >
          {char}
        </motion.span>
      ))}
    </span>
  );
}

export default function HeroSection() {
  const [slideIdx, setSlideIdx] = useState(0);
  const { settings } = useSettings();

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % heroSlides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const waUrl = buildWhatsAppUrl(settings.whatsapp, {
    hotelName: settings.hotelName,
    message: 'Hello MAHALAKSHMI Concierge, I would like to enquire about suite availability.',
  });

  return (
    <section className="hero-root">
      {/* Cinematic Background Slideshow with Slow Ken Burns Zoom */}
      <AnimatePresence mode="sync">
        <motion.div
          key={heroSlides[slideIdx].image}
          className="hero-bg-layer"
          style={{ backgroundImage: `url(${heroSlides[slideIdx].image})` }}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1.12 }}
          exit={{ opacity: 0 }}
          transition={{
            opacity: { duration: 1.4, ease: 'easeInOut' },
            scale: { duration: 7.5, ease: 'linear' },
          }}
        />
      </AnimatePresence>

      {/* Dark Royal Overlay */}
      <div className="hero-overlay" />

      <div className="container hero-content">
        <div className="hero-grid">
          {/* Left Side: Animated Royal Typography */}
          <div className="hero-left">
            <motion.div
              className="hero-eyebrow"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Sparkles size={13} /> Five-Star Royal Sanctuary
            </motion.div>

            <h1 className="hero-title">
              <LetterReveal text={animatedTextLines[0]} className="gold-text" delayStart={0.1} />
            </h1>

            <motion.p
              className="hero-tagline"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.85 }}
            >
              {animatedTextLines[1]}
            </motion.p>

            <motion.p
              className="hero-subtagline"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 1.15 }}
            >
              {animatedTextLines[2]}
            </motion.p>

            <motion.div
              className="hero-ctas"
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 1.4 }}
            >
              <Link to="/booking" className="btn btn-gold btn-lg">
                Reserve Your Stay <ArrowRight size={17} />
              </Link>
              <Link to="/rooms" className="btn btn-outline btn-lg">
                Explore Rooms
              </Link>
            </motion.div>

            {/* Slide Indicators */}
            <div className="hero-dots">
              {heroSlides.map((s, i) => (
                <button
                  key={s.image}
                  type="button"
                  onClick={() => setSlideIdx(i)}
                  className={`hero-dot ${i === slideIdx ? 'active' : ''}`}
                  aria-label={`View ${s.label}`}
                />
              ))}
              <span className="hero-slide-label">{heroSlides[slideIdx].label}</span>
            </div>
          </div>

          {/* Right Side: Animated Promotional Showcase & Floating Cards */}
          <div className="hero-right">
            <motion.div
              className="hero-promo-photo"
              initial={{ opacity: 0, scale: 0.92, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.35 }}
            >
              <img src="/images/rooms/luxury-suite.jpg" alt="MAHALAKSHMI Luxury Suite" />
              <div className="hero-promo-photo-caption">
                <span>Signature Suite</span>
                <strong>Royal Hospitality</strong>
              </div>
            </motion.div>

            {/* Floating Card: Room Available Indicator */}
            <motion.div
              className="promo-float promo-available"
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0, y: [0, -8, 0] }}
              transition={{
                opacity: { duration: 0.6, delay: 0.7 },
                x: { duration: 0.6, delay: 0.7 },
                y: { repeat: Infinity, duration: 4.4, ease: 'easeInOut' },
              }}
            >
              <span className="pulse-dot" />
              <div>
                <strong>Rooms Available</strong>
                <small>AC &amp; Non-AC Categories</small>
              </div>
            </motion.div>

            {/* Floating Card: New Booking Notification */}
            <motion.div
              className="promo-float promo-new-booking"
              initial={{ opacity: 0, x: 26 }}
              animate={{ opacity: 1, x: 0, y: [0, 9, 0] }}
              transition={{
                opacity: { duration: 0.6, delay: 0.95 },
                x: { duration: 0.6, delay: 0.95 },
                y: { repeat: Infinity, duration: 5.1, ease: 'easeInOut' },
              }}
            >
              <div className="promo-icon gold">
                <CalendarCheck2 size={17} />
              </div>
              <div>
                <strong>Instant Booking</strong>
                <small>Live MongoDB Availability</small>
              </div>
            </motion.div>

            {/* Floating Card: Booking Confirmation */}
            <motion.div
              className="promo-float promo-confirmed"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: [0, -6, 0] }}
              transition={{
                opacity: { duration: 0.6, delay: 1.15 },
                y: { repeat: Infinity, duration: 4.8, ease: 'easeInOut' },
              }}
            >
              <div className="promo-icon green">
                <BadgeCheck size={17} />
              </div>
              <div>
                <strong>Booking Confirmed</strong>
                <small>Unique ID &amp; Receipt</small>
              </div>
            </motion.div>

            {/* Floating Card: WhatsApp Enquiry */}
            <motion.a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              className="promo-float promo-whatsapp"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0, y: [0, 7, 0] }}
              whileHover={{ scale: 1.05 }}
              transition={{
                opacity: { duration: 0.6, delay: 1.3 },
                x: { duration: 0.6, delay: 1.3 },
                y: { repeat: Infinity, duration: 4.2, ease: 'easeInOut' },
              }}
            >
              <div className="promo-icon wa">
                <MessageCircle size={17} />
              </div>
              <div>
                <strong>WhatsApp Enquiry</strong>
                <small>24/7 Concierge Reply</small>
              </div>
            </motion.a>
          </div>
        </div>

        {/* Interactive Booking Search Bar */}
        <motion.div
          className="hero-search-wrap"
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 1.1 }}
        >
          <BookingSearch />
        </motion.div>
      </div>
    </section>
  );
}
