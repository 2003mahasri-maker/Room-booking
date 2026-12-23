import { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import {
  BedDouble,
  Users,
  Maximize2,
  Wind,
  Coffee,
  CheckCircle2,
  AlertTriangle,
  MessageCircle,
  ArrowLeft,
} from 'lucide-react';
import { roomService } from '../services/roomService';
import { useSettings } from '../context/SettingsContext';
import { formatCurrency, buildWhatsAppUrl, toDateInputValue, addDays } from '../utils/format';

export default function RoomDetails() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { settings } = useSettings();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const today = toDateInputValue(new Date());
  const [checkIn, setCheckIn] = useState(searchParams.get('checkIn') || today);
  const [checkOut, setCheckOut] = useState(searchParams.get('checkOut') || addDays(today, 2));
  const [numRooms, setNumRooms] = useState(Number(searchParams.get('rooms')) || 1);
  const [availResult, setAvailResult] = useState(null);

  useEffect(() => {
    setLoading(true);
    roomService
      .getRoomById(id)
      .then((d) => setRoom(d.room))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const checkLiveAvailability = async () => {
    try {
      const data = await roomService.checkAvailability(id, {
        checkIn,
        checkOut,
        numberOfRooms: numRooms,
      });
      setAvailResult(data);
    } catch (err) {
      setAvailResult({ available: false, reason: err.message });
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ paddingTop: 140, paddingBottom: 80 }}>
        <div className="skeleton" style={{ height: 420, marginBottom: 24 }} />
        <div className="skeleton" style={{ height: 40, width: '45%', marginBottom: 14 }} />
        <div className="skeleton" style={{ height: 120 }} />
      </div>
    );
  }

  if (error || !room) {
    return (
      <div className="container" style={{ paddingTop: 160, paddingBottom: 100, textAlign: 'center' }}>
        <div className="alert alert-error" style={{ maxWidth: 500, margin: '0 auto 24px' }}>
          {error || 'Room not found.'}
        </div>
        <Link to="/rooms" className="btn btn-gold">
          <ArrowLeft size={16} /> Back to Rooms
        </Link>
      </div>
    );
  }

  const symbol = settings.taxConfiguration?.currencySymbol || '₹';
  const images = room.images?.length ? room.images : ['/images/rooms/deluxe-room.jpg'];

  const waUrl = buildWhatsAppUrl(settings.whatsapp, {
    hotelName: settings.hotelName,
    roomName: `${room.roomName} (${room.category})`,
    airConditioning: room.airConditioning,
    checkIn,
    checkOut,
    numberOfRooms: numRooms,
    price: room.pricePerNight,
    message: 'I would like to book this room.',
  });

  const bookUrl = `/booking?roomId=${room._id}&checkIn=${checkIn}&checkOut=${checkOut}&rooms=${numRooms}`;

  return (
    <div style={{ paddingTop: 112, paddingBottom: 80 }}>
      <div className="container">
        <Link
          to="/rooms"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--gold-light)', fontSize: '0.86rem', marginBottom: 20 }}
        >
          <ArrowLeft size={16} /> Back to All Rooms
        </Link>

        {/* Swiper Gallery */}
        <div style={{ borderRadius: 22, overflow: 'hidden', border: '1.5px solid var(--border-gold)', marginBottom: 32 }}>
          <Swiper
            modules={[Navigation, Pagination, Autoplay]}
            navigation
            pagination={{ clickable: true }}
            autoplay={{ delay: 4500 }}
            loop={images.length > 1}
            style={{ height: 'clamp(300px, 52vh, 520px)' }}
          >
            {images.map((src, i) => (
              <SwiperSlide key={`${src}-${i}`}>
                <img src={src} alt={`${room.roomName} ${i + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

        <div className="room-details-grid" style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.75fr', gap: 32, alignItems: 'start' }}>
          {/* Details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                <span className="badge badge-gold">{room.category}</span>
                <span className={`badge ${room.airConditioning === 'AC' ? 'badge-ac' : 'badge-nonac'}`}>
                  <Wind size={11} /> {room.airConditioning}
                </span>
                {room.breakfastAvailable && (
                  <span className="badge badge-gold">
                    <Coffee size={11} /> Breakfast Available
                  </span>
                )}
              </div>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.9rem, 3.2vw, 2.7rem)', marginBottom: 8 }}>
                {room.roomName}
              </h1>
              <p style={{ color: 'var(--sand-muted)', fontSize: '0.88rem' }}>
                Room No. {room.roomNumber} · {room.totalUnits} unit(s) in category
              </p>
            </div>

            <div className="glass-card" style={{ padding: 22, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 18 }}>
              <Spec icon={BedDouble} label="Bed Type" value={`${room.numberOfBeds} ${room.bedType}`} />
              <Spec icon={Users} label="Max Capacity" value={`${room.maxAdults} Adults, ${room.maxChildren} Child`} />
              <Spec icon={Maximize2} label="Room Size" value={room.roomSize} />
              <Spec icon={Wind} label="Climate" value={room.airConditioning} />
            </div>

            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', color: 'var(--gold-light)', marginBottom: 10 }}>
                About This Room
              </h2>
              <p style={{ color: 'var(--ivory-soft)', lineHeight: 1.85 }}>{room.description}</p>
            </div>

            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', color: 'var(--gold-light)', marginBottom: 14 }}>
                Room Facilities
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
                {(room.facilities || []).map((fac) => (
                  <div
                    key={fac}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 9,
                      padding: '10px 14px',
                      borderRadius: 10,
                      background: 'rgba(212,175,55,0.06)',
                      border: '1px solid rgba(212,175,55,0.2)',
                      fontSize: '0.86rem',
                    }}
                  >
                    <CheckCircle2 size={15} color="#D4AF37" />
                    <span>{fac}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sticky Booking Box */}
          <div className="luxury-card" style={{ padding: 26, position: 'sticky', top: 100 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 16 }}>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--gold-light)', lineHeight: 1 }}>
                  {formatCurrency(room.pricePerNight, symbol)}
                </div>
                <small style={{ color: 'var(--sand-muted)' }}>per night + applicable taxes</small>
              </div>
              <span className={`badge badge-${room.status}`}>{room.status}</span>
            </div>

            <div style={{ fontSize: '0.82rem', color: 'var(--sand-muted)', marginBottom: 18 }}>
              Extra Bed Charge: <strong style={{ color: 'var(--ivory-soft)' }}>{formatCurrency(room.extraBedPrice, symbol)} / night</strong>
            </div>

            <div className="gold-divider" />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 16 }}>
              <div className="form-group">
                <label className="form-label">Check-in</label>
                <input type="date" className="form-control" min={today} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Check-out</label>
                <input type="date" className="form-control" min={addDays(checkIn, 1)} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Number of Rooms</label>
                <input type="number" className="form-control" min="1" max="10" value={numRooms} onChange={(e) => setNumRooms(Number(e.target.value))} />
              </div>
              <button type="button" onClick={checkLiveAvailability} className="btn btn-outline btn-sm">
                Check Live Availability
              </button>
            </div>

            {availResult && (
              <div className={`alert ${availResult.available ? 'alert-success' : 'alert-error'}`} style={{ marginBottom: 16, fontSize: '0.82rem' }}>
                {availResult.available ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
                <span>
                  {availResult.available
                    ? `Available! (${availResult.availableUnits} unit(s) open)`
                    : availResult.reason}
                </span>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Link to={bookUrl} className="btn btn-gold" style={{ width: '100%' }}>
                Proceed to Book Now
              </Link>
              <a href={waUrl} target="_blank" rel="noreferrer" className="btn btn-whatsapp" style={{ width: '100%' }}>
                <MessageCircle size={16} /> WhatsApp Enquiry
              </a>
            </div>
          </div>
        </div>
      </div>
      <style>{`
        @media (max-width: 960px) {
          .room-details-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}

function Spec({ icon: Icon, label, value }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
      <div style={{ width: 38, height: 38, borderRadius: 10, background: 'rgba(212,175,55,0.12)', display: 'grid', placeItems: 'center', color: '#D4AF37' }}>
        <Icon size={18} />
      </div>
      <div>
        <div style={{ fontSize: '0.7rem', color: 'var(--sand-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</div>
        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{value}</div>
      </div>
    </div>
  );
}
