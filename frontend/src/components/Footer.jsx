import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Phone,
  Mail,
  MapPin,
  Instagram,
  Facebook,
  Youtube,
  MessageCircle,
  ExternalLink,
  X,
} from 'lucide-react';
import Logo from './Logo';
import { useSettings } from '../context/SettingsContext';
import { buildWhatsAppUrl } from '../utils/format';

export default function Footer() {
  const { settings } = useSettings();
  const [policyModal, setPolicyModal] = useState(null);

  const policyTitles = {
    privacy: 'Privacy Policy',
    terms: 'Terms & Conditions',
    cancellation: 'Cancellation Policy',
  };

  return (
    <footer
      style={{
        background: 'linear-gradient(180deg, #100c09 0%, #070605 100%)',
        borderTop: '1px solid var(--border-gold)',
        paddingTop: 72,
        marginTop: 40,
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 40,
            paddingBottom: 52,
          }}
        >
          {/* Brand */}
          <div>
            <Logo size={42} />
            <p style={{ color: 'var(--sand-muted)', fontSize: '0.9rem', marginTop: 18, lineHeight: 1.75 }}>
              {settings.tagline || 'Experience Luxury. Enjoy Comfort. Create Memories.'} A five-star
              royal sanctuary uniting timeless hospitality with contemporary comfort.
            </p>
            <div style={{ display: 'flex', gap: 12, marginTop: 22 }}>
              {[
                { icon: Instagram, href: settings.socialLinks?.instagram || 'https://instagram.com', label: 'Instagram' },
                { icon: Facebook, href: settings.socialLinks?.facebook || 'https://facebook.com', label: 'Facebook' },
                { icon: Youtube, href: settings.socialLinks?.youtube || 'https://youtube.com', label: 'YouTube' },
                {
                  icon: MessageCircle,
                  href: buildWhatsAppUrl(settings.whatsapp, { hotelName: settings.hotelName }),
                  label: 'WhatsApp',
                },
              ].map(({ icon: Icon, href, label }) => (
                <motion.a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  whileHover={{ y: -4, scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    border: '1px solid var(--border-gold)',
                    background: 'rgba(212,175,55,0.08)',
                    display: 'grid',
                    placeItems: 'center',
                    color: 'var(--gold-light)',
                  }}
                >
                  <Icon size={17} />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4
              style={{
                fontFamily: 'var(--font-display)',
                color: 'var(--champagne-gold)',
                fontSize: '0.95rem',
                letterSpacing: '0.16em',
                marginBottom: 18,
              }}
            >
              Quick Links
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.9rem', color: 'var(--ivory-soft)' }}>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About MAHALAKSHMI</Link></li>
              <li><Link to="/rooms">Rooms &amp; Suites</Link></li>
              <li><Link to="/gallery">Gallery &amp; Videos</Link></li>
              <li><Link to="/offers">Special Packages &amp; Offers</Link></li>
              <li><Link to="/reviews">Guest Reviews</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
          </div>

          {/* Rooms */}
          <div>
            <h4
              style={{
                fontFamily: 'var(--font-display)',
                color: 'var(--champagne-gold)',
                fontSize: '0.95rem',
                letterSpacing: '0.16em',
                marginBottom: 18,
              }}
            >
              Accommodations
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.9rem', color: 'var(--ivory-soft)' }}>
              <li><Link to="/rooms?category=AC+Standard+Room">AC Standard Room</Link></li>
              <li><Link to="/rooms?category=Non-AC+Standard+Room">Non-AC Standard Room</Link></li>
              <li><Link to="/rooms?category=AC+Deluxe+Room">AC Deluxe Room</Link></li>
              <li><Link to="/rooms?category=Premium+AC+Room">Premium AC Room</Link></li>
              <li><Link to="/rooms?category=Executive+Room">Executive Room</Link></li>
              <li><Link to="/rooms?category=Luxury+Suite">Luxury Suite</Link></li>
              <li><Link to="/rooms?category=Family+Room">Family &amp; Couple Rooms</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4
              style={{
                fontFamily: 'var(--font-display)',
                color: 'var(--champagne-gold)',
                fontSize: '0.95rem',
                letterSpacing: '0.16em',
                marginBottom: 18,
              }}
            >
              Concierge &amp; Location
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, fontSize: '0.88rem', color: 'var(--sand-muted)' }}>
              <div style={{ display: 'flex', gap: 10 }}>
                <MapPin size={17} style={{ color: 'var(--champagne-gold)', flexShrink: 0, marginTop: 3 }} />
                <span>{settings.address}</span>
              </div>
              <a href={`tel:${settings.contact}`} style={{ display: 'flex', gap: 10, color: 'var(--ivory-soft)' }}>
                <Phone size={16} style={{ color: 'var(--champagne-gold)', flexShrink: 0, marginTop: 2 }} />
                <span>{settings.contact}</span>
              </a>
              <a href={`mailto:${settings.email}`} style={{ display: 'flex', gap: 10, color: 'var(--ivory-soft)' }}>
                <Mail size={16} style={{ color: 'var(--champagne-gold)', flexShrink: 0, marginTop: 2 }} />
                <span>{settings.email}</span>
              </a>
              <a
                href={settings.googleMapsUrl || 'https://maps.google.com'}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline btn-sm"
                style={{ width: 'fit-content', marginTop: 6 }}
              >
                <ExternalLink size={14} /> Open Google Maps
              </a>
            </div>
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid rgba(212,175,55,0.2)',
            padding: '22px 0 32px',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 14,
            fontSize: '0.82rem',
            color: 'var(--sand-muted)',
          }}
        >
          <span>© {new Date().getFullYear()} {settings.hotelName || 'MAHALAKSHMI'} Luxury Hotel. All rights reserved.</span>
          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
            {['privacy', 'terms', 'cancellation'].map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setPolicyModal(key)}
                style={{ color: 'var(--ivory-soft)', fontSize: '0.82rem', textDecoration: 'underline', textDecorationColor: 'rgba(212,175,55,0.4)' }}
              >
                {policyTitles[key]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {policyModal && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPolicyModal(null)}
          >
            <motion.div
              className="modal-panel"
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setPolicyModal(null)}
                style={{ position: 'absolute', top: 20, right: 20, color: 'var(--gold-light)' }}
              >
                <X size={22} />
              </button>
              <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--gold-light)', marginBottom: 14 }}>
                {policyTitles[policyModal]}
              </h3>
              <p style={{ color: 'var(--ivory-soft)', lineHeight: 1.8 }}>
                {settings.policies?.[policyModal] ||
                  'Please contact our 24/7 concierge for the latest hotel policy details.'}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </footer>
  );
}
