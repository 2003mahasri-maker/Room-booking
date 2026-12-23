import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BedDouble,
  CheckCircle2,
  Clock,
  XCircle,
  Users,
  IndianRupee,
  CalendarCheck,
  KeyRound,
  AlertCircle,
} from 'lucide-react';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/format';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/stats')
      .then((r) => setData(r.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => <div key={i} className="skeleton" style={{ height: 112 }} />)}
      </div>
    );
  }

  const s = data?.stats || {};
  const recent = data?.recentBookings || [];

  const cards = [
    { label: 'Total Rooms', value: s.totalRooms || 0, sub: `${s.totalInventoryUnits || 0} total units`, icon: BedDouble, color: '#D4AF37' },
    { label: 'Available Rooms', value: s.availableRooms || 0, sub: 'Open today', icon: KeyRound, color: '#34d399' },
    { label: 'Occupied Rooms', value: s.occupiedRooms || 0, sub: 'Reserved today', icon: AlertCircle, color: '#fbbf24' },
    { label: 'Total Bookings', value: s.totalBookings || 0, sub: 'All reservations', icon: CalendarCheck, color: '#60a5fa' },
    { label: 'Pending Bookings', value: s.pendingBookings || 0, sub: 'Awaiting confirmation', icon: Clock, color: '#fcd34d' },
    { label: 'Confirmed Bookings', value: s.confirmedBookings || 0, sub: 'Active stays', icon: CheckCircle2, color: '#34d399' },
    { label: 'Cancelled Bookings', value: s.cancelledBookings || 0, sub: 'Cancelled', icon: XCircle, color: '#f87171' },
    { label: 'Total Customers', value: s.totalCustomers || 0, sub: 'Registered guests', icon: Users, color: '#c084fc' },
    { label: 'Revenue', value: formatCurrency(s.revenue || 0), sub: `Paid: ${formatCurrency(s.paidRevenue || 0)}`, icon: IndianRupee, color: '#F5D98C' },
  ];

  return (
    <div>
      <div className="admin-header">
        <div>
          <h1>MAHALAKSHMI <span className="gold-text">Dashboard</span></h1>
          <p style={{ color: 'var(--sand-muted)', fontSize: '0.88rem' }}>
            Real-time hotel occupancy, reservations, customer stats, and revenue overview.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/admin/rooms" className="btn btn-gold btn-sm">Manage Rooms</Link>
          <Link to="/admin/bookings" className="btn btn-outline btn-sm">View Bookings</Link>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 18, marginBottom: 32 }}>
        {cards.map(({ label, value, sub, icon: Icon, color }) => (
          <div key={label} className="glass-card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
              <span style={{ fontSize: '0.74rem', letterSpacing: '0.09em', textTransform: 'uppercase', color: 'var(--sand-muted)' }}>
                {label}
              </span>
              <Icon size={18} color={color} />
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: 'var(--warm-ivory)', lineHeight: 1.1 }}>
              {value}
            </div>
            <small style={{ color: 'var(--sand-muted)', fontSize: '0.74rem' }}>{sub}</small>
          </div>
        ))}
      </div>

      <div className="glass-card" style={{ padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', color: 'var(--gold-light)' }}>
            Recent Bookings
          </h2>
          <Link to="/admin/bookings" style={{ fontSize: '0.82rem', color: 'var(--gold-light)' }}>
            View All →
          </Link>
        </div>

        <div className="table-wrap">
          <table className="luxury-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Guest</th>
                <th>Room</th>
                <th>Dates</th>
                <th>Amount</th>
                <th>Booking Status</th>
                <th>Payment</th>
              </tr>
            </thead>
            <tbody>
              {recent.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 28, color: 'var(--sand-muted)' }}>No bookings yet.</td></tr>
              ) : (
                recent.map((b) => (
                  <tr key={b._id}>
                    <td style={{ color: 'var(--gold-light)', fontWeight: 600 }}>{b.bookingId}</td>
                    <td>
                      <div>{b.customerDetails?.name}</div>
                      <small style={{ color: 'var(--sand-muted)' }}>{b.customerDetails?.phone}</small>
                    </td>
                    <td>{b.roomSnapshot?.category}</td>
                    <td>{formatDate(b.checkIn)} – {formatDate(b.checkOut)}</td>
                    <td style={{ fontWeight: 600 }}>{formatCurrency(b.totalPrice)}</td>
                    <td><span className={`badge badge-${b.bookingStatus?.toLowerCase()}`}>{b.bookingStatus}</span></td>
                    <td><span className={`badge badge-${b.paymentStatus?.toLowerCase()}`}>{b.paymentStatus}</span></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
