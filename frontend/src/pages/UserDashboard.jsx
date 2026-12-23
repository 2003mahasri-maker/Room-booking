import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, CreditCard, User, Star, Download, XCircle, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { authService } from '../services/authService';
import { bookingService } from '../services/bookingService';
import api from '../services/api';
import { formatCurrency, formatDate, downloadBookingReceipt } from '../utils/format';

export default function UserDashboard() {
  const { user, setUser } = useAuth();
  const { settings } = useSettings();
  const [tab, setTab] = useState('bookings');
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [myReviews, setMyReviews] = useState([]);
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [reviewForm, setReviewForm] = useState({ rating: 5, roomCategory: '', comment: '' });
  const [notice, setNotice] = useState(null);

  const loadData = useCallback(async () => {
    try {
      const [bData, pData, rData] = await Promise.all([
        bookingService.getMyBookings(),
        bookingService.getMyPayments(),
        api.get('/reviews/my-reviews').then((r) => r.data),
      ]);
      setBookings(bData.bookings || []);
      setPayments(pData.payments || []);
      setMyReviews(rData.reviews || []);
    } catch (err) {
      setNotice({ type: 'error', msg: err.message });
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await bookingService.cancelBooking(id, 'Cancelled from guest dashboard');
      setNotice({ type: 'success', msg: 'Booking cancelled successfully.' });
      loadData();
    } catch (err) {
      setNotice({ type: 'error', msg: err.message });
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      const data = await authService.updateProfile(profileForm);
      setUser(data.user);
      setNotice({ type: 'success', msg: 'Profile updated successfully.' });
    } catch (err) {
      setNotice({ type: 'error', msg: err.message });
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/reviews', reviewForm);
      setNotice({ type: 'success', msg: data.message });
      setReviewForm({ rating: 5, roomCategory: '', comment: '' });
      loadData();
    } catch (err) {
      setNotice({ type: 'error', msg: err.message });
    }
  };

  const symbol = settings.taxConfiguration?.currencySymbol || '₹';

  return (
    <div style={{ paddingTop: 118, paddingBottom: 80 }}>
      <div className="container">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16, marginBottom: 28 }}>
          <div>
            <span className="eyebrow" style={{ justifyContent: 'flex-start' }}>Guest Portal</span>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.1rem' }}>
              Welcome, <span className="gold-text">{user?.name}</span>
            </h1>
          </div>
          <Link to="/booking" className="btn btn-gold btn-sm">
            + New Reservation
          </Link>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 24 }}>
          {[
            { id: 'bookings', icon: CalendarCheck, label: `My Bookings (${bookings.length})` },
            { id: 'payments', icon: CreditCard, label: `Payments (${payments.length})` },
            { id: 'reviews', icon: Star, label: `My Reviews (${myReviews.length})` },
            { id: 'profile', icon: User, label: 'Edit Profile' },
          ].map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`btn btn-sm ${tab === id ? 'btn-gold' : 'btn-ghost'}`}
            >
              <Icon size={14} /> {label}
            </button>
          ))}
        </div>

        {notice && (
          <div className={`alert ${notice.type === 'success' ? 'alert-success' : 'alert-error'}`} style={{ marginBottom: 20 }}>
            {notice.msg}
          </div>
        )}

        {/* Bookings Tab */}
        {tab === 'bookings' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {bookings.length === 0 ? (
              <div className="glass-card" style={{ padding: 48, textAlign: 'center' }}>
                <p style={{ color: 'var(--sand-muted)', marginBottom: 16 }}>You haven’t made any reservations yet.</p>
                <Link to="/rooms" className="btn btn-gold btn-sm">Explore Rooms</Link>
              </div>
            ) : (
              bookings.map((b) => (
                <div key={b._id} className="luxury-card" style={{ padding: 22 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 16 }}>
                    <div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                        <strong style={{ color: 'var(--gold-light)', fontFamily: 'var(--font-display)' }}>
                          {b.bookingId}
                        </strong>
                        <span className={`badge badge-${b.bookingStatus?.toLowerCase()}`}>{b.bookingStatus}</span>
                        <span className={`badge badge-${b.paymentStatus?.toLowerCase()}`}>Payment: {b.paymentStatus}</span>
                      </div>
                      <h3 style={{ fontSize: '1.1rem', marginBottom: 4 }}>
                        {b.roomSnapshot?.roomName} ({b.roomSnapshot?.category}) · {b.roomSnapshot?.airConditioning}
                      </h3>
                      <p style={{ fontSize: '0.86rem', color: 'var(--sand-muted)' }}>
                        {formatDate(b.checkIn)} → {formatDate(b.checkOut)} ({b.numberOfNights}N) · {b.numberOfRooms} Room(s) · {b.adults} Adults, {b.children} Children
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--gold-light)' }}>
                        {formatCurrency(b.totalPrice, symbol)}
                      </div>
                      <div style={{ display: 'flex', gap: 8, marginTop: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          onClick={() => downloadBookingReceipt(b, settings)}
                          className="btn btn-outline btn-sm"
                        >
                          <Download size={13} /> Confirmation
                        </button>
                        {['Pending', 'Confirmed'].includes(b.bookingStatus) && (
                          <button type="button" onClick={() => handleCancel(b._id)} className="btn btn-danger btn-sm">
                            <XCircle size={13} /> Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Payments Tab */}
        {tab === 'payments' && (
          <div className="table-wrap">
            <table className="luxury-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Date</th>
                  <th>Method</th>
                  <th>Transaction ID</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {payments.length === 0 ? (
                  <tr><td colSpan={6} style={{ textAlign: 'center', padding: 32, color: 'var(--sand-muted)' }}>No payment records yet.</td></tr>
                ) : (
                  payments.map((p) => (
                    <tr key={p._id}>
                      <td style={{ color: 'var(--gold-light)', fontWeight: 600 }}>{p.bookingId}</td>
                      <td>{formatDate(p.createdAt)}</td>
                      <td>{p.method}</td>
                      <td>{p.transactionId || p.razorpayPaymentId || '—'}</td>
                      <td>{formatCurrency(p.amount, symbol)}</td>
                      <td><span className={`badge badge-${p.status?.toLowerCase()}`}>{p.status}</span></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Reviews Tab */}
        {tab === 'reviews' && (
          <div className="grid-2" style={{ gap: 24, alignItems: 'start' }}>
            <form onSubmit={handleReviewSubmit} className="glass-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--gold-light)' }}>Submit a Review</h3>
              <div className="form-group">
                <label className="form-label">Star Rating</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" onClick={() => setReviewForm({ ...reviewForm, rating: n })}>
                      <Star size={24} fill={n <= reviewForm.rating ? '#D4AF37' : 'transparent'} color="#D4AF37" />
                    </button>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Room Category</label>
                <input className="form-control" value={reviewForm.roomCategory} onChange={(e) => setReviewForm({ ...reviewForm, roomCategory: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Your Review *</label>
                <textarea className="form-control" required value={reviewForm.comment} onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })} />
              </div>
              <button type="submit" className="btn btn-gold btn-sm"><Send size={14} /> Submit Review</button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {myReviews.map((r) => (
                <div key={r._id} className="glass-card" style={{ padding: 18 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div style={{ display: 'flex', gap: 3 }}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} size={14} fill={n <= r.rating ? '#D4AF37' : 'transparent'} color="#D4AF37" />
                      ))}
                    </div>
                    <span className={`badge badge-${r.approvalStatus?.toLowerCase()}`}>{r.approvalStatus}</span>
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--ivory-soft)' }}>{r.comment}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Profile Tab */}
        {tab === 'profile' && (
          <form onSubmit={handleProfileSave} className="glass-card" style={{ maxWidth: 520, padding: 28, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--gold-light)' }}>Personal Information</h3>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-control" required value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input className="form-control" value={user?.email || ''} disabled style={{ opacity: 0.6 }} />
            </div>
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input className="form-control" value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} />
            </div>
            <button type="submit" className="btn btn-gold" style={{ width: 'fit-content' }}>Save Changes</button>
          </form>
        )}
      </div>
    </div>
  );
}
