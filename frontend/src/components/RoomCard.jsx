import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BedDouble, Users, Maximize2, MessageCircle, Wind, Eye, Coffee } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { formatCurrency, buildWhatsAppUrl } from '../utils/format';

export default function RoomCard({ room, searchParams = {} }) {
  const { settings } = useSettings();
  const symbol = settings.taxConfiguration?.currencySymbol || '₹';

  const query = new URLSearchParams();
  if (searchParams.checkIn) query.set('checkIn', searchParams.checkIn);
  if (searchParams.checkOut) query.set('checkOut', searchParams.checkOut);
  if (searchParams.adults) query.set('adults', searchParams.adults);
  if (searchParams.children) query.set('children', searchParams.children);
  if (searchParams.rooms) query.set('rooms', searchParams.rooms);
  const qs = query.toString() ? `?${query.toString()}` : '';

  const bookingQuery = new URLSearchParams(query);
  bookingQuery.set('roomId', room._id);

  const waUrl = buildWhatsAppUrl(settings.whatsapp, {
    hotelName: settings.hotelName,
    roomName: `${room.roomName} (${room.category})`,
    airConditioning: room.airConditioning,
    checkIn: searchParams.checkIn,
    checkOut: searchParams.checkOut,
    guests: searchParams.adults
      ? `${searchParams.adults} Adults, ${searchParams.children || 0} Children`
      : undefined,
    numberOfRooms: searchParams.rooms,
    price: room.pricePerNight,
    message: 'I would like to enquire about booking this room.',
  });

  const coverImg = room.images?.[0] || '/images/rooms/deluxe-room.jpg';

  return (
    <motion.article
      className="luxury-card"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45 }}
      style={{ display: 'flex', flexDirection: 'column', height: '100%' }}
    >
      <div style={{ position: 'relative', height: 230, overflow: 'hidden' }}>
        <motion.img
          src={coverImg}
          alt={room.roomName}
          whileHover={{ scale: 1.07 }}
          transition={{ duration: 0.55 }}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(10,9,8,0.22) 0%, transparent 45%, rgba(10,9,8,0.88) 100%)',
          }}
        />
        <div style={{ position: 'absolute', top: 14, left: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span className={`badge ${room.airConditioning === 'AC' ? 'badge-ac' : 'badge-nonac'}`}>
            <Wind size={11} /> {room.airConditioning}
          </span>
          {room.breakfastAvailable && (
            <span className="badge badge-gold">
              <Coffee size={11} /> Breakfast
            </span>
          )}
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: 14,
            left: 16,
            right: 16,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
          }}
        >
          <span style={{ fontSize: '0.72rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--gold-light)' }}>
            {room.category}
          </span>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', color: 'var(--gold-light)', lineHeight: 1 }}>
              {formatCurrency(room.pricePerNight, symbol)}
            </div>
            <small style={{ color: 'var(--sand-muted)', fontSize: '0.7rem' }}>per night</small>
          </div>
        </div>
      </div>

      <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14, flex: 1 }}>
        <div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', color: 'var(--warm-ivory)', marginBottom: 6 }}>
            {room.roomName}
          </h3>
          <p style={{ color: 'var(--sand-muted)', fontSize: '0.86rem', lineHeight: 1.6, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {room.description}
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 14,
            fontSize: '0.8rem',
            color: 'var(--ivory-soft)',
            padding: '10px 0',
            borderTop: '1px solid var(--border-subtle)',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <BedDouble size={14} color="#D4AF37" /> {room.numberOfBeds} {room.bedType}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Users size={14} color="#D4AF37" /> {room.maxAdults}A / {room.maxChildren}C
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Maximize2 size={14} color="#D4AF37" /> {room.roomSize}
          </span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {(room.facilities || []).slice(0, 4).map((f) => (
            <span
              key={f}
              style={{
                fontSize: '0.7rem',
                padding: '3px 9px',
                borderRadius: 99,
                background: 'rgba(212,175,55,0.08)',
                border: '1px solid rgba(212,175,55,0.2)',
                color: 'var(--ivory-soft)',
              }}
            >
              {f}
            </span>
          ))}
        </div>

        {room.availableUnits !== undefined && (
          <div style={{ fontSize: '0.76rem', color: '#6ee7b7' }}>
            ● {room.availableUnits} unit{room.availableUnits !== 1 ? 's' : ''} available
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9, marginTop: 'auto' }}>
          <Link to={`/rooms/${room._id}${qs}`} className="btn btn-outline btn-sm">
            <Eye size={13} /> Details
          </Link>
          <Link to={`/booking?${bookingQuery.toString()}`} className="btn btn-gold btn-sm">
            Book Now
          </Link>
          <a
            href={waUrl}
            target="_blank"
            rel="noreferrer"
            className="btn btn-whatsapp btn-sm"
            style={{ gridColumn: '1 / -1' }}
          >
            <MessageCircle size={14} /> WhatsApp Enquiry
          </a>
        </div>
      </div>
    </motion.article>
  );
}
