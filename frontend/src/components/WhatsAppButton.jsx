import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { buildWhatsAppUrl } from '../utils/format';

export default function WhatsAppButton() {
  const { settings } = useSettings();
  const url = buildWhatsAppUrl(settings.whatsapp, {
    hotelName: settings.hotelName,
    message: 'Hello! I would like assistance with room booking at MAHALAKSHMI.',
  });

  return (
    <motion.a
      href={url}
      target="_blank"
      rel="noreferrer"
      aria-label="WhatsApp Enquiry"
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ delay: 0.8, type: 'spring', stiffness: 260 }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.95 }}
      style={{
        position: 'fixed',
        bottom: 26,
        right: 26,
        zIndex: 850,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '13px 20px',
        borderRadius: 999,
        background: 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)',
        color: '#fff',
        fontWeight: 600,
        fontSize: '0.84rem',
        boxShadow: '0 10px 28px rgba(37, 211, 102, 0.4)',
      }}
    >
      <motion.span
        animate={{ rotate: [0, -10, 10, -5, 0] }}
        transition={{ repeat: Infinity, duration: 3.5, repeatDelay: 2 }}
        style={{ display: 'flex' }}
      >
        <MessageCircle size={20} fill="rgba(255,255,255,0.22)" />
      </motion.span>
      <span className="wa-fab-label">WhatsApp Enquiry</span>
    </motion.a>
  );
}
