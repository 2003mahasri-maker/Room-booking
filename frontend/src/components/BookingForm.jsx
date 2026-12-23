import { useState, useEffect, useCallback } from 'react';
import { CreditCard, Building2, AlertCircle, Tag, Loader2 } from 'lucide-react';
import { bookingService } from '../services/bookingService';
import { paymentService } from '../services/paymentService';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { toDateInputValue, addDays, formatCurrency } from '../utils/format';
import PriceSummary from './PriceSummary';
import BookingSuccessModal from './BookingSuccessModal';

export default function BookingForm({
  rooms = [],
  services = [],
  packages = [],
  initialRoomId = '',
  initialPackageId = '',
  initialDates = {},
}) {
  const { user } = useAuth();
  const { settings } = useSettings();
  const today = toDateInputValue(new Date());

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    checkIn: initialDates.checkIn || today,
    checkInTime: settings.defaultCheckInTime || '14:00',
    checkOut: initialDates.checkOut || addDays(today, 2),
    checkOutTime: settings.defaultCheckOutTime || '11:00',
    adults: Number(initialDates.adults) || 2,
    children: Number(initialDates.children) || 0,
    numberOfRooms: Number(initialDates.rooms) || 1,
    roomId: initialRoomId || rooms[0]?._id || '',
    airConditioningFilter: 'All',
    bedPreference: 'Any',
    numberOfBeds: 1,
    extraBed: false,
    extraBedCount: 1,
    mealPreference: 'No Preference',
    breakfast: false,
    lunch: false,
    dinner: false,
    earlyCheckIn: false,
    lateCheckOut: false,
    airportPickup: false,
    specialRequests: '',
    selectedServiceIds: [],
    packageId: initialPackageId || '',
    promoCode: '',
    paymentMethod: 'Pay at Hotel',
  });

  const [breakdown, setBreakdown] = useState(null);
  const [availability, setAvailability] = useState(null);
  const [calculating, setCalculating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  useEffect(() => {
    if (user) {
      setForm((p) => ({
        ...p,
        name: p.name || user.name || '',
        email: p.email || user.email || '',
        phone: p.phone || user.phone || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    if (initialRoomId) {
      setForm((p) => ({ ...p, roomId: initialRoomId }));
    } else if (!form.roomId && rooms.length > 0) {
      setForm((p) => ({ ...p, roomId: rooms[0]._id }));
    }
  }, [initialRoomId, rooms]);

  const selectedRoom = rooms.find((r) => r._id === form.roomId) || null;
  const filteredRooms =
    form.airConditioningFilter === 'All'
      ? rooms
      : rooms.filter((r) => r.airConditioning === form.airConditioningFilter);

  const extraServices = services.filter(
    (s) =>
      s.status === 'active' &&
      !['breakfast', 'lunch', 'dinner', 'extra_bed', 'early_check_in', 'late_check_out', 'airport_pickup'].includes(s.code)
  );

  const refreshCalculation = useCallback(async () => {
    if (!form.roomId || !form.checkIn || !form.checkOut) return;
    if (new Date(form.checkOut) <= new Date(form.checkIn)) {
      setBreakdown(null);
      setAvailability({ available: false, reason: 'Check-out date must be after check-in date.' });
      return;
    }
    setCalculating(true);
    try {
      const data = await bookingService.calculatePrice({
        roomId: form.roomId,
        checkIn: form.checkIn,
        checkOut: form.checkOut,
        adults: form.adults,
        children: form.children,
        numberOfRooms: form.numberOfRooms,
        extraBed: form.extraBed,
        extraBedCount: form.extraBed ? form.extraBedCount : 0,
        meals: {
          breakfast: form.breakfast,
          lunch: form.lunch,
          dinner: form.dinner,
        },
        earlyCheckIn: form.earlyCheckIn,
        lateCheckOut: form.lateCheckOut,
        airportPickup: form.airportPickup,
        selectedServiceIds: form.selectedServiceIds,
        packageId: form.packageId || null,
        promoCode: form.promoCode,
      });
      setBreakdown(data.breakdown);
      setAvailability(data.availability);
    } catch (err) {
      setBreakdown(null);
      setAvailability({ available: false, reason: err.message });
    } finally {
      setCalculating(false);
    }
  }, [
    form.roomId,
    form.checkIn,
    form.checkOut,
    form.adults,
    form.children,
    form.numberOfRooms,
    form.extraBed,
    form.extraBedCount,
    form.breakfast,
    form.lunch,
    form.dinner,
    form.earlyCheckIn,
    form.lateCheckOut,
    form.airportPickup,
    form.selectedServiceIds,
    form.packageId,
    form.promoCode,
  ]);

  useEffect(() => {
    const t = setTimeout(() => {
      refreshCalculation();
    }, 280);
    return () => clearTimeout(t);
  }, [refreshCalculation]);

  const toggleService = (id) => {
    setForm((p) => ({
      ...p,
      selectedServiceIds: p.selectedServiceIds.includes(id)
        ? p.selectedServiceIds.filter((s) => s !== id)
        : [...p.selectedServiceIds, id],
    }));
  };

  const validate = () => {
    if (!form.name.trim()) return 'Please enter your full name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return 'Please enter a valid email address.';
    if (!form.phone.trim() || form.phone.replace(/\D/g, '').length < 8)
      return 'Please enter a valid phone number.';
    if (!form.roomId) return 'Please select a room.';
    if (!form.checkIn || !form.checkOut || new Date(form.checkOut) <= new Date(form.checkIn))
      return 'Check-out date must be after check-in date.';
    if (availability && !availability.available) return availability.reason;
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErr = validate();
    if (validationErr) {
      setError(validationErr);
      return;
    }
    setError('');
    setSubmitting(true);

    try {
      const payload = {
        roomId: form.roomId,
        customerDetails: {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
        },
        checkIn: form.checkIn,
        checkInTime: form.checkInTime,
        checkOut: form.checkOut,
        checkOutTime: form.checkOutTime,
        adults: Number(form.adults),
        children: Number(form.children),
        numberOfRooms: Number(form.numberOfRooms),
        bedPreference: form.bedPreference,
        numberOfBeds: Number(form.numberOfBeds),
        extraBed: form.extraBed,
        extraBedCount: form.extraBed ? Number(form.extraBedCount) : 0,
        mealPreference: form.mealPreference,
        meals: {
          breakfast: form.breakfast,
          lunch: form.lunch,
          dinner: form.dinner,
        },
        earlyCheckIn: form.earlyCheckIn,
        lateCheckOut: form.lateCheckOut,
        airportPickup: form.airportPickup,
        specialRequests: form.specialRequests,
        selectedServiceIds: form.selectedServiceIds,
        packageId: form.packageId || null,
        promoCode: form.promoCode,
        paymentMethod: form.paymentMethod,
      };

      const res = await bookingService.createBooking(payload);
      let finalBooking = res.booking;

      // If customer selected online Razorpay payment, create order and launch Checkout
      if (form.paymentMethod === 'Razorpay') {
        try {
          const orderData = await paymentService.createOrder(finalBooking._id);
          if (orderData.configured && window.Razorpay) {
            await new Promise((resolve) => {
              const rzp = new window.Razorpay({
                key: orderData.keyId,
                amount: orderData.order.amount,
                currency: orderData.order.currency,
                name: 'MAHALAKSHMI',
                description: `Booking ${finalBooking.bookingId}`,
                order_id: orderData.order.id,
                prefill: {
                  name: form.name,
                  email: form.email,
                  contact: form.phone,
                },
                theme: { color: '#D4AF37' },
                handler: async (response) => {
                  try {
                    const verified = await paymentService.verifyPayment({
                      bookingId: finalBooking._id,
                      ...response,
                    });
                    finalBooking = verified.booking;
                  } catch (verifyErr) {
                    setError(verifyErr.message);
                  }
                  resolve();
                },
                modal: { ondismiss: () => resolve() },
              });
              rzp.open();
            });
          }
        } catch (payErr) {
          // Booking is safely created as Pending; let customer know about payment gateway keys
          setError(`Booking ${finalBooking.bookingId} saved as Pending. ${payErr.message}`);
        }
      }

      setConfirmedBooking(finalBooking);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1.35fr 0.85fr', gap: 30, alignItems: 'start' }} className="booking-layout">
      <form onSubmit={handleSubmit} className="glass-card" style={{ padding: 30, display: 'flex', flexDirection: 'column', gap: 26 }}>
        {error && (
          <div className="alert alert-error">
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{error}</span>
          </div>
        )}

        {/* Section 1: Customer Information */}
        <div>
          <h3 className="booking-step-title">1. Customer Information</h3>
          <div className="grid-3" style={{ gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input
                type="text"
                className="form-control"
                required
                placeholder="Enter full name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <input
                type="email"
                className="form-control"
                required
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Phone Number *</label>
              <input
                type="tel"
                className="form-control"
                required
                placeholder="+91 98765 43210"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* Section 2: Stay Information */}
        <div>
          <h3 className="booking-step-title">2. Stay Information</h3>
          <div className="grid-2" style={{ gap: 14, marginBottom: 14 }}>
            <div className="form-group">
              <label className="form-label">Check-in Date *</label>
              <input
                type="date"
                className="form-control"
                min={today}
                value={form.checkIn}
                onChange={(e) => {
                  const nextIn = e.target.value;
                  setForm((p) => ({
                    ...p,
                    checkIn: nextIn,
                    checkOut: p.checkOut <= nextIn ? addDays(nextIn, 1) : p.checkOut,
                  }));
                }}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Check-in Time</label>
              <input
                type="time"
                className="form-control"
                value={form.checkInTime}
                onChange={(e) => setForm({ ...form, checkInTime: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Check-out Date *</label>
              <input
                type="date"
                className="form-control"
                min={addDays(form.checkIn, 1)}
                value={form.checkOut}
                onChange={(e) => setForm({ ...form, checkOut: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Check-out Time</label>
              <input
                type="time"
                className="form-control"
                value={form.checkOutTime}
                onChange={(e) => setForm({ ...form, checkOutTime: e.target.value })}
              />
            </div>
          </div>
          <div className="grid-3" style={{ gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Adults</label>
              <input type="number" className="form-control" min="1" max="20" value={form.adults} onChange={(e) => setForm({ ...form, adults: Number(e.target.value) })} />
            </div>
            <div className="form-group">
              <label className="form-label">Children</label>
              <input type="number" className="form-control" min="0" max="15" value={form.children} onChange={(e) => setForm({ ...form, children: Number(e.target.value) })} />
            </div>
            <div className="form-group">
              <label className="form-label">Number of Rooms</label>
              <input type="number" className="form-control" min="1" max="10" value={form.numberOfRooms} onChange={(e) => setForm({ ...form, numberOfRooms: Number(e.target.value) })} />
            </div>
          </div>
        </div>

        {/* Section 3: Room Selection */}
        <div>
          <h3 className="booking-step-title">3. Room Selection</h3>
          <div className="grid-2" style={{ gap: 14, marginBottom: 14 }}>
            <div className="form-group">
              <label className="form-label">AC / Non-AC Preference</label>
              <select
                className="form-control"
                value={form.airConditioningFilter}
                onChange={(e) => {
                  const val = e.target.value;
                  const nextList = val === 'All' ? rooms : rooms.filter((r) => r.airConditioning === val);
                  setForm((p) => ({
                    ...p,
                    airConditioningFilter: val,
                    roomId: nextList.some((r) => r._id === p.roomId) ? p.roomId : nextList[0]?._id || '',
                  }));
                }}
              >
                <option value="All">All Rooms (AC &amp; Non-AC)</option>
                <option value="AC">AC Rooms Only</option>
                <option value="Non-AC">Non-AC Rooms Only</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Room Category &amp; Suite *</label>
              <select
                className="form-control"
                required
                value={form.roomId}
                onChange={(e) => setForm({ ...form, roomId: e.target.value })}
              >
                {filteredRooms.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.roomName} — {r.category} ({r.airConditioning}) · {formatCurrency(r.pricePerNight)}/night
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid-3" style={{ gap: 14, alignItems: 'end' }}>
            <div className="form-group">
              <label className="form-label">Bed Preference</label>
              <select className="form-control" value={form.bedPreference} onChange={(e) => setForm({ ...form, bedPreference: e.target.value })}>
                <option value="Any">Any</option>
                <option value="Single">Single</option>
                <option value="Double">Double</option>
                <option value="Queen">Queen</option>
                <option value="King">King</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Number of Beds</label>
              <input type="number" className="form-control" min="1" max="4" value={form.numberOfBeds} onChange={(e) => setForm({ ...form, numberOfBeds: Number(e.target.value) })} />
            </div>
            <label className="check-pill" style={{ height: 44 }}>
              <input
                type="checkbox"
                checked={form.extraBed}
                onChange={(e) => setForm({ ...form, extraBed: e.target.checked })}
              />
              <span>Extra Bed ({selectedRoom ? formatCurrency(selectedRoom.extraBedPrice) : '—'}/N)</span>
            </label>
          </div>
          {form.extraBed && (
            <div style={{ marginTop: 12, maxWidth: 200 }} className="form-group">
              <label className="form-label">Extra Bed Quantity</label>
              <input type="number" className="form-control" min="1" max="4" value={form.extraBedCount} onChange={(e) => setForm({ ...form, extraBedCount: Number(e.target.value) })} />
            </div>
          )}
        </div>

        {/* Section 4: Meals, Preferences & Additional Services */}
        <div>
          <h3 className="booking-step-title">4. Meals &amp; Additional Preferences</h3>
          <div className="grid-2" style={{ gap: 14, marginBottom: 14 }}>
            <div className="form-group">
              <label className="form-label">Meal Preference</label>
              <select className="form-control" value={form.mealPreference} onChange={(e) => setForm({ ...form, mealPreference: e.target.value })}>
                <option value="No Preference">No Preference</option>
                <option value="Room Only">Room Only</option>
                <option value="Vegetarian">Vegetarian</option>
                <option value="Non-Vegetarian">Non-Vegetarian</option>
                <option value="Vegan">Vegan</option>
                <option value="Jain">Jain</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Apply Package (Optional)</label>
              <select className="form-control" value={form.packageId} onChange={(e) => setForm({ ...form, packageId: e.target.value })}>
                <option value="">No Package</option>
                {packages.map((pkg) => (
                  <option key={pkg._id} value={pkg._id}>
                    {pkg.name} ({pkg.discount}% off room tariff)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
            {[
              { key: 'breakfast', label: 'Breakfast' },
              { key: 'lunch', label: 'Lunch' },
              { key: 'dinner', label: 'Dinner' },
              { key: 'earlyCheckIn', label: 'Early Check-in' },
              { key: 'lateCheckOut', label: 'Late Check-out' },
              { key: 'airportPickup', label: 'Airport Pickup' },
            ].map(({ key, label }) => (
              <label key={key} className={`check-pill ${form[key] ? 'active' : ''}`}>
                <input
                  type="checkbox"
                  checked={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>

          {extraServices.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <label className="form-label" style={{ display: 'block', marginBottom: 8 }}>Extra Hotel Services</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
                {extraServices.map((svc) => {
                  const active = form.selectedServiceIds.includes(svc._id);
                  return (
                    <label key={svc._id} className={`check-pill ${active ? 'active' : ''}`} style={{ justifyContent: 'space-between' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <input type="checkbox" checked={active} onChange={() => toggleService(svc._id)} />
                        {svc.name}
                      </span>
                      <small style={{ color: 'var(--gold-light)' }}>{formatCurrency(svc.price)}</small>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid-2" style={{ gap: 14 }}>
            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <Tag size={12} /> Promo Code
              </label>
              <input
                type="text"
                className="form-control"
                placeholder={settings.taxConfiguration?.activePromoCode ? `Try ${settings.taxConfiguration.activePromoCode}` : 'Enter promo code'}
                value={form.promoCode}
                onChange={(e) => setForm({ ...form, promoCode: e.target.value.toUpperCase() })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Special Requests</label>
              <input
                type="text"
                className="form-control"
                placeholder="Honeymoon décor, high floor, baby crib..."
                value={form.specialRequests}
                onChange={(e) => setForm({ ...form, specialRequests: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* Section 5: Payment Method */}
        <div>
          <h3 className="booking-step-title">5. Payment Method</h3>
          <div className="grid-2" style={{ gap: 12 }}>
            <button
              type="button"
              onClick={() => setForm({ ...form, paymentMethod: 'Pay at Hotel' })}
              className={`pay-option ${form.paymentMethod === 'Pay at Hotel' ? 'active' : ''}`}
            >
              <Building2 size={20} color="#D4AF37" />
              <div style={{ textAlign: 'left' }}>
                <strong>Pay at Hotel</strong>
                <small>Reserve now &amp; settle at reception</small>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setForm({ ...form, paymentMethod: 'Razorpay' })}
              className={`pay-option ${form.paymentMethod === 'Razorpay' ? 'active' : ''}`}
            >
              <CreditCard size={20} color="#D4AF37" />
              <div style={{ textAlign: 'left' }}>
                <strong>Pay Online (Razorpay)</strong>
                <small>UPI, Cards, NetBanking</small>
              </div>
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-gold btn-lg"
          disabled={submitting || (availability && !availability.available)}
          style={{ width: '100%' }}
        >
          {submitting ? (
            <>
              <Loader2 size={18} className="spin-icon" /> Confirming Reservation…
            </>
          ) : (
            `Confirm Booking ${breakdown ? `· ${formatCurrency(breakdown.totalPrice)}` : ''}`
          )}
        </button>
      </form>

      <PriceSummary
        room={selectedRoom}
        breakdown={breakdown}
        availability={availability}
        calculating={calculating}
      />

      {confirmedBooking && (
        <BookingSuccessModal
          booking={confirmedBooking}
          onClose={() => setConfirmedBooking(null)}
        />
      )}

      <style>{`
        .booking-step-title {
          font-family: var(--font-display);
          font-size: 1.05rem;
          color: var(--gold-light);
          letter-spacing: 0.08em;
          margin-bottom: 14px;
          padding-bottom: 8px;
          border-bottom: 1px solid rgba(212,175,55,0.22);
        }
        .check-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 9px 14px;
          border-radius: 10px;
          border: 1px solid rgba(212,175,55,0.24);
          background: rgba(12,10,8,0.65);
          font-size: 0.84rem;
          color: var(--ivory-soft);
          cursor: pointer;
          transition: all 0.2s;
        }
        .check-pill input { accent-color: #D4AF37; width: 15px; height: 15px; }
        .check-pill.active {
          border-color: #D4AF37;
          background: rgba(212,175,55,0.16);
          color: var(--gold-light);
        }
        .pay-option {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px 16px;
          border-radius: 12px;
          border: 1px solid rgba(212,175,55,0.24);
          background: rgba(12,10,8,0.65);
          transition: all 0.2s;
        }
        .pay-option strong { display: block; font-size: 0.9rem; color: var(--warm-ivory); }
        .pay-option small { display: block; font-size: 0.74rem; color: var(--sand-muted); }
        .pay-option.active {
          border-color: #D4AF37;
          background: rgba(212,175,55,0.14);
          box-shadow: 0 0 0 2px rgba(212,175,55,0.18);
        }
        .spin-icon { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @media (max-width: 980px) {
          .booking-layout { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
