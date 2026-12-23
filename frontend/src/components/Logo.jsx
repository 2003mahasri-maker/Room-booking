import { motion } from 'framer-motion';

export default function Logo({ compact = false, size = 38 }) {
  return (
    <motion.div
      className="brand-logo"
      whileHover={{ scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 280, damping: 20 }}
      style={{ display: 'inline-flex', alignItems: 'center', gap: 12, userSelect: 'none' }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="MAHALAKSHMI Royal Crest"
      >
        <defs>
          <linearGradient id="mhlGold" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F5D98C" />
            <stop offset="50%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#9C7A24" />
          </linearGradient>
        </defs>
        {/* Outer royal diamond frame */}
        <path
          d="M32 3L59 32L32 61L5 32L32 3Z"
          stroke="url(#mhlGold)"
          strokeWidth="2.2"
          fill="rgba(212,175,55,0.06)"
        />
        <path
          d="M32 9L53 32L32 55L11 32L32 9Z"
          stroke="url(#mhlGold)"
          strokeWidth="1"
          strokeOpacity="0.6"
        />
        {/* Royal Lotus Crown */}
        <path
          d="M32 18C35 24 37.5 29 37.5 34C37.5 37.5 35 40 32 40C29 40 26.5 37.5 26.5 34C26.5 29 29 24 32 18Z"
          fill="url(#mhlGold)"
        />
        <path
          d="M21 26C25 27.5 28 31 28.5 36.5C24.5 36 21.5 33 21 26Z"
          fill="url(#mhlGold)"
          fillOpacity="0.88"
        />
        <path
          d="M43 26C39 27.5 36 31 35.5 36.5C39.5 36 42.5 33 43 26Z"
          fill="url(#mhlGold)"
          fillOpacity="0.88"
        />
        {/* Base royal bar */}
        <path
          d="M20 42H44"
          stroke="url(#mhlGold)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="32" cy="14" r="2" fill="#F5D98C" />
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.05 }}>
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: compact ? '1.08rem' : '1.28rem',
            fontWeight: 600,
            letterSpacing: '0.22em',
            background: 'var(--gold-gradient)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
          }}
        >
          MAHALAKSHMI
        </span>
        {!compact && (
          <span
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '0.58rem',
              letterSpacing: '0.32em',
              color: '#b5a790',
              textTransform: 'uppercase',
              marginTop: 3,
            }}
          >
            Luxury Hotel &amp; Suites
          </span>
        )}
      </div>
    </motion.div>
  );
}
