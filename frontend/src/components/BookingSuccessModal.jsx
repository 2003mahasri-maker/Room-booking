import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Download, MessageCircle, Eye, X } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { formatCurrency, formatDate, buildWhatsAppUrl, downloadBookingReceipt } from '../utils/format';

export default function BookingSuccessModal({ booking, onClose }) {
  const { settings } = useSettings();
  if (!booking) return null;

  const waUrl = buildWhatsAppUrl(settings.whatsapp, {
    hotelName: settings.hotelName,
    bookingId: booking.bookingId,
    roomName: booking.roomSnapshot?.roomName || booking.roomSnapshot?.category,
    airConditioning: booking.roomSnapshot?.airConditioning,
    checkIn: formatDate(booking.checkIn),
    checkOut: formatDate(booking.checkOut),
    guests: `${booking.adults} Adults, ${booking.children} Children`,
    numberOfRooms: booking.numberOfRooms,
    price: booking.totalPrice,
    message: 'I have submitted my booking request and would like to confirm details.',
  });

  return (
    <AnimatePresence>
      <motion.div
        className="modal-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="modal-panel"
          style={{ maxWidth: 660, textAlign: 'center' }}
          initial={{ scale: 0.88, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.88, opacity: 0 }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{ position: 'absolute', top: 18, right: 18, color: 'var(--sand-muted)' }}
          >
            <X size={22} />
          </button>

          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, delay: 0.1 }}
            style={{
              width: 72,
              height: 72,
              borderRadius: '50%',
              margin: '0 auto 16px',
              background: 'rgba(52, 211, 153, 0.18)',
              border: '2px solid #34d399',
              display: 'grid',
              placeItems: 'center',
              color: '#34d399',
            }}
          >
            <CheckCircle2 size={38} />
          </motion.div>

          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', marginBottom: 6 }} className="gold-text">
            Congratulations!
          </h2>
          <p style={{ color: 'var(--ivory-soft)', marginBottom: 22 }}>
            Your booking request has been submitted successfully.
          </p>

          <div
            style={{
              textAlign: 'left',
              background: 'rgba(10, 8, 6, 0.72)',
              border: '1px solid var(--border-gold)',
              borderRadius: 14,
              padding: 20,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: 14,
              fontSize: '0.88rem',
              marginBottom: 24,
            }}
          >
            <Detail label="Booking ID" value={booking.bookingId} highlight />
            <Detail label="Customer Name" value={booking.customerDetails?.name} />
            <Detail label="Room Category" value={booking.roomSnapshot?.category} />
            <Detail label="AC / Non-AC" value={booking.roomSnapshot?.airConditioning} />
            <Detail label="Check-in" value={`${formatDate(booking.checkIn)} (${booking.checkInTime})`} />
            <Detail label="Check-out" value={`${formatDate(booking.checkOut)} (${booking.checkOutTime})`} />
            <Detail label="Guests" value={`${booking.adults} Adults, ${booking.children} Children`} />
            <Detail label="Number of Rooms" value={String(booking.numberOfRooms)} />
            <Detail label="Total Amount" value={formatCurrency(booking.totalPrice)} highlight />
            <Detail label="Booking Status" value={booking.bookingStatus} />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
            <Link to="/dashboard" className="btn btn-gold btn-sm">
              <Eye size={15} /> View Booking
            </Link>
            <button
              type="button"
              onClick={() => downloadBookingReceipt(booking, settings)}
              className="btn btn-outline btn-sm"
            >
              <Download size={15} /> Download Confirmation
            </button>
            <a href={waUrl} target="_blank" rel="noreferrer" className="btn btn-whatsapp btn-sm">
              <MessageCircle size={15} /> WhatsApp Enquiry
            </a>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function Detail({ label, value, highlight }) {
  return (
    <div>
      <div style={{ fontSize: '0.7rem', letterSpacing: '0.09em', textTransform: 'uppercase', color: 'var(--sand-muted)' }}>
        {label}
      </div>
      <div style={{ fontWeight: 600, color: highlight ? 'var(--gold-light)' : 'var(--warm-ivory)' }}>
        {value}
      </div>
    </div>
  );
}
