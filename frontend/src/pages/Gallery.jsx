import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import api from '../services/api';

const CATEGORIES = [
  'All',
  'Room Gallery',
  'Hotel Interior',
  'Hotel Exterior',
  'Restaurant',
  'Swimming Pool',
  'Events',
  'Promotional Videos',
];

export default function Gallery() {
  const [items, setItems] = useState([]);
  const [activeCat, setActiveCat] = useState('All');
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = activeCat === 'All' ? {} : { category: activeCat };
    api
      .get('/gallery', { params })
      .then((r) => setItems(r.data.items || []))
      .finally(() => setLoading(false));
  }, [activeCat]);

  const activeItem = lightboxIdx !== null ? items[lightboxIdx] : null;

  return (
    <div>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Visual Showcase</span>
          <h1>
            Gallery &amp; <span className="gold-text">Videos</span>
          </h1>
          <p>
            Explore the architecture, royal suites, twilight pool, fine dining salon, and grand
            celebrations of MAHALAKSHMI.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {/* Category Filter Tabs */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginBottom: 38 }}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCat(cat)}
                className={`btn btn-sm ${activeCat === cat ? 'btn-gold' : 'btn-ghost'}`}
              >
                {cat}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid-3">
              {[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="skeleton" style={{ height: 260 }} />)}
            </div>
          ) : items.length === 0 ? (
            <div className="glass-card" style={{ padding: 48, textAlign: 'center', color: 'var(--sand-muted)' }}>
              No media items in this category yet. Administrators can upload photos and videos via the Admin Dashboard.
            </div>
          ) : (
            <div className="grid-3" style={{ gap: 20 }}>
              {items.map((item, idx) => (
                <motion.div
                  key={item._id}
                  layout
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileHover={{ y: -5 }}
                  onClick={() => setLightboxIdx(idx)}
                  className="luxury-card"
                  style={{ cursor: 'pointer', position: 'relative', height: 260 }}
                >
                  {item.mediaType === 'video' ? (
                    <video
                      src={item.mediaUrl}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      muted
                    />
                  ) : (
                    <img
                      src={item.mediaUrl}
                      alt={item.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  )}
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(180deg, rgba(10,9,8,0.1) 0%, rgba(10,9,8,0.88) 100%)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'flex-end',
                      padding: 18,
                    }}
                  >
                    {item.mediaType === 'video' && (
                      <div
                        style={{
                          position: 'absolute',
                          top: '50%',
                          left: '50%',
                          transform: 'translate(-50%, -50%)',
                          width: 54,
                          height: 54,
                          borderRadius: '50%',
                          background: 'rgba(212,175,55,0.9)',
                          color: '#140f08',
                          display: 'grid',
                          placeItems: 'center',
                        }}
                      >
                        <Play size={22} fill="#140f08" />
                      </div>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                      <div>
                        <small style={{ color: 'var(--champagne-gold)', fontSize: '0.68rem', letterSpacing: '0.14em', textTransform: 'uppercase' }}>
                          {item.category}
                        </small>
                        <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '1.02rem' }}>{item.title}</h4>
                      </div>
                      <Maximize2 size={16} color="#D4AF37" />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              style={{ position: 'fixed', top: 24, right: 24, color: '#fff', zIndex: 1300 }}
            >
              <X size={28} />
            </button>
            {items.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((lightboxIdx - 1 + items.length) % items.length);
                  }}
                  style={{ position: 'fixed', left: 20, top: '50%', color: 'var(--gold-light)', zIndex: 1300 }}
                >
                  <ChevronLeft size={36} />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((lightboxIdx + 1) % items.length);
                  }}
                  style={{ position: 'fixed', right: 20, top: '50%', color: 'var(--gold-light)', zIndex: 1300 }}
                >
                  <ChevronRight size={36} />
                </button>
              </>
            )}
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              style={{ maxWidth: '90vw', maxHeight: '86vh', textAlign: 'center' }}
            >
              {activeItem.mediaType === 'video' ? (
                <video
                  src={activeItem.mediaUrl}
                  controls
                  autoPlay
                  style={{ maxWidth: '88vw', maxHeight: '72vh', borderRadius: 14, border: '1px solid var(--border-gold)' }}
                />
              ) : (
                <img
                  src={activeItem.mediaUrl}
                  alt={activeItem.title}
                  style={{ maxWidth: '88vw', maxHeight: '72vh', borderRadius: 14, border: '1px solid var(--border-gold)' }}
                />
              )}
              <div style={{ marginTop: 14 }}>
                <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--gold-light)' }}>{activeItem.title}</h3>
                {activeItem.description && (
                  <p style={{ color: 'var(--sand-muted)', fontSize: '0.9rem' }}>{activeItem.description}</p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
