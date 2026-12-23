import { CheckCircle2, AlertTriangle, Loader2, ShieldCheck } from 'lucide-react';
import { formatCurrency } from '../utils/format';

export default function PriceSummary({ room, breakdown, availability, calculating }) {
  const symbol = breakdown?.currencySymbol || '₹';

  return (
    <div
      className="luxury-card"
      style={{ padding: 26, position: 'sticky', top: 100 }}
    >
      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', color: 'var(--gold-light)', letterSpacing: '0.1em', marginBottom: 16 }}>
        Reservation Summary
      </h3>

      {room ? (
        <div style={{ display: 'flex', gap: 14, marginBottom: 18 }}>
          <img
            src={room.images?.[0] || '/images/rooms/deluxe-room.jpg'}
            alt={room.roomName}
            style={{ width: 82, height: 68, borderRadius: 10, objectFit: 'cover', border: '1px solid var(--border-gold)' }}
          />
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--champagne-gold)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              {room.category}
            </div>
            <div style={{ fontWeight: 600, color: 'var(--warm-ivory)', fontSize: '0.96rem' }}>
              {room.roomName}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--sand-muted)' }}>
              {room.airConditioning} · {room.bedType} Bed
            </div>
          </div>
        </div>
      ) : (
        <p style={{ color: 'var(--sand-muted)', fontSize: '0.9rem', marginBottom: 16 }}>
          Select a room to calculate live dynamic pricing from our database.
        </p>
      )}

      {/* Availability Status */}
      {availability && (
        <div
          className={`alert ${availability.available ? 'alert-success' : 'alert-error'}`}
          style={{ marginBottom: 16, padding: '10px 12px', fontSize: '0.82rem' }}
        >
          {availability.available ? (
            <>
              <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>
                Available! ({availability.availableUnits} of {availability.totalUnits} units open for these dates)
              </span>
            </>
          ) : (
            <>
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{availability.reason}</span>
            </>
          )}
        </div>
      )}

      <div className="gold-divider" />

      {calculating ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--gold-light)', padding: '18px 0' }}>
          <Loader2 size={18} className="spin-icon" /> Calculating live price…
        </div>
      ) : breakdown ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.88rem' }}>
          <Row label={`Room (${breakdown.numberOfNights}N × ${breakdown.numberOfRooms}R)`} value={formatCurrency(breakdown.roomTotal, symbol)} />
          {breakdown.extraBedTotal > 0 && (
            <Row label={`Extra Bed (${breakdown.extraBedCount} × ${breakdown.numberOfNights}N)`} value={formatCurrency(breakdown.extraBedTotal, symbol)} />
          )}
          {breakdown.breakfastTotal > 0 && (
            <Row label="Breakfast Charges" value={formatCurrency(breakdown.breakfastTotal, symbol)} />
          )}
          {breakdown.lunchTotal > 0 && (
            <Row label="Lunch Charges" value={formatCurrency(breakdown.lunchTotal, symbol)} />
          )}
          {breakdown.dinnerTotal > 0 && (
            <Row label="Dinner Charges" value={formatCurrency(breakdown.dinnerTotal, symbol)} />
          )}
          {(breakdown.additionalServices || []).map((svc) => (
            <Row key={svc.name} label={svc.name} value={formatCurrency(svc.total, symbol)} />
          ))}
          {breakdown.discount > 0 && (
            <Row
              label={`Discount ${breakdown.appliedPromo ? `(${breakdown.appliedPromo})` : breakdown.appliedPackage ? `(${breakdown.appliedPackage.name})` : ''}`}
              value={`- ${formatCurrency(breakdown.discount, symbol)}`}
              color="#6ee7b7"
            />
          )}
          <Row label={`Taxes (GST ${breakdown.taxRate}%)`} value={formatCurrency(breakdown.tax, symbol)} />

          <div className="gold-divider" style={{ margin: '8px 0' }} />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', color: 'var(--warm-ivory)' }}>
              Final Amount
            </span>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', color: 'var(--gold-light)', fontWeight: 600 }}>
              {formatCurrency(breakdown.totalPrice, symbol)}
            </span>
          </div>
          <small style={{ color: 'var(--sand-muted)', fontSize: '0.74rem' }}>
            All rates &amp; taxes dynamically verified from MAHALAKSHMI backend settings.
          </small>
        </div>
      ) : (
        <p style={{ color: 'var(--sand-muted)', fontSize: '0.85rem' }}>
          Choose check-in and check-out dates to see your detailed price breakdown.
        </p>
      )}

      <div
        style={{
          marginTop: 20,
          padding: '10px 12px',
          borderRadius: 10,
          background: 'rgba(212,175,55,0.06)',
          border: '1px solid rgba(212,175,55,0.2)',
          display: 'flex',
          alignItems: 'center',
          gap: 9,
          fontSize: '0.76rem',
          color: 'var(--sand-muted)',
        }}
      >
        <ShieldCheck size={16} color="#D4AF37" style={{ flexShrink: 0 }} />
        <span>Zero double-booking guarantee via atomic server reservation validation.</span>
      </div>
    </div>
  );
}

function Row({ label, value, color }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, color: color || 'var(--ivory-soft)' }}>
      <span style={{ color: color || 'var(--sand-muted)' }}>{label}</span>
      <span style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{value}</span>
    </div>
  );
}
