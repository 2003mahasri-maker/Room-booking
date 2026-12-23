import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Crown, HeartHandshake, Eye, Target, ShieldCheck, Sparkles, ArrowRight } from 'lucide-react';

export default function About() {
  return (
    <div>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Our Legacy</span>
          <h1>
            About <span className="gold-text">MAHALAKSHMI</span>
          </h1>
          <p>
            Timeless royal grace meets serene five-star comfort — where every arrival feels like
            coming home to elegance.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-2" style={{ gap: 48, alignItems: 'center' }}>
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span className="eyebrow" style={{ justifyContent: 'flex-start' }}>Introduction</span>
              <h2 className="section-title" style={{ textAlign: 'left' }}>
                A Sanctuary of <span className="gold-text">Timeless Luxury</span>
              </h2>
              <p style={{ color: 'var(--ivory-soft)', lineHeight: 1.85, marginBottom: 16 }}>
                MAHALAKSHMI was born from a singular belief: true luxury lies in warmth, quiet
                perfection, and thoughtful details. Every suite and chamber has been sculpted using
                rich walnut timber, warm ivory linens, Italian marble baths, and golden twilight
                accents that soothe the senses after every journey.
              </p>
              <p style={{ color: 'var(--sand-muted)', lineHeight: 1.85, marginBottom: 24 }}>
                Whether you arrive for a romantic celebration, a multi-generational family holiday,
                or a high-profile corporate summit, our dedicated concierge orchestrates every
                moment with gracious South Indian warmth and international five-star standards.
              </p>
              <Link to="/rooms" className="btn btn-gold">
                Explore Our Suites <ArrowRight size={16} />
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="grid-2"
              style={{ gap: 16 }}
            >
              <img
                src="/images/hotel/hero-lobby.jpg"
                alt="MAHALAKSHMI Lobby"
                style={{ width: '100%', height: 260, objectFit: 'cover', borderRadius: 16, border: '1px solid var(--border-gold)' }}
              />
              <img
                src="/images/hotel/hero-pool.jpg"
                alt="MAHALAKSHMI Pool"
                style={{ width: '100%', height: 260, objectFit: 'cover', borderRadius: 16, border: '1px solid var(--border-gold)', marginTop: 28 }}
              />
            </motion.div>
          </div>
        </div>
      </section>

      <section className="section" style={{ background: 'rgba(22,16,12,0.48)', borderTop: '1px solid var(--border-subtle)', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div className="grid-2" style={{ gap: 28 }}>
            <div className="luxury-card" style={{ padding: 34 }}>
              <Eye size={30} color="#D4AF37" style={{ marginBottom: 14 }} />
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', color: 'var(--gold-light)', marginBottom: 12 }}>
                Our Vision
              </h3>
              <p style={{ color: 'var(--ivory-soft)', lineHeight: 1.8 }}>
                To be celebrated as the region’s finest royal luxury destination, setting an
                enduring benchmark for architectural elegance, heartfelt service, and effortless
                digital hospitality.
              </p>
            </div>
            <div className="luxury-card" style={{ padding: 34 }}>
              <Target size={30} color="#D4AF37" style={{ marginBottom: 14 }} />
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', color: 'var(--gold-light)', marginBottom: 12 }}>
                Our Mission
              </h3>
              <p style={{ color: 'var(--ivory-soft)', lineHeight: 1.8 }}>
                To curate personalized, stress-free stays backed by transparent dynamic pricing,
                guaranteed room availability, gourmet dining, and genuine warmth from arrival to
                farewell.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">Pillars of Excellence</span>
            <h2 className="section-title">
              The <span className="gold-text">MAHALAKSHMI</span> Promise
            </h2>
          </div>
          <div className="grid-4">
            {[
              { icon: Crown, title: 'Luxury Accommodation', desc: 'Nine distinct AC & Non-AC room categories tailored for every traveler.' },
              { icon: HeartHandshake, title: 'Heartfelt Hospitality', desc: '24/7 concierge, personal butler service, and seamless WhatsApp support.' },
              { icon: ShieldCheck, title: 'Guest Satisfaction', desc: 'Impeccable hygiene, secure floors, and verified guest-first policies.' },
              { icon: Sparkles, title: 'Curated Experiences', desc: 'Fine dining, twilight pool, Ayurvedic spa, and bespoke celebration packages.' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="glass-card" style={{ padding: 26, textAlign: 'center' }}>
                <Icon size={28} color="#D4AF37" style={{ margin: '0 auto 14px' }} />
                <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', marginBottom: 8 }}>{title}</h4>
                <p style={{ color: 'var(--sand-muted)', fontSize: '0.86rem' }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Cinematic Tour Showcase */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div
            className="luxury-card"
            style={{
              position: 'relative',
              height: 400,
              background: 'linear-gradient(120deg, rgba(10,9,8,0.85), rgba(10,9,8,0.52)), url(/images/hotel/hero-suite.jpg) center/cover',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: 32,
            }}
          >
            <div>
              <span className="eyebrow">Visual Experience</span>
              <h2 className="section-title">
                Experience the <span className="gold-text">Grandeur</span>
              </h2>
              <p style={{ maxWidth: 560, margin: '0 auto 24px', color: 'var(--ivory-soft)' }}>
                Step inside our suites, fine-dining salon, infinity pool, and grand banquet halls
                in our interactive Gallery &amp; Promotional Videos showcase.
              </p>
              <Link to="/gallery" className="btn btn-gold btn-lg">
                Open Gallery &amp; Videos
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
