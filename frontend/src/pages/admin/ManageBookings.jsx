import { useState, useEffect, useCallback } from 'react';
import { Search } from 'lucide-react';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/format';

export default function ManageBookings() {
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    const params = {};
    if (status !== 'All') params.status = status;
    if (search.trim()) params.search = search.trim();
    const { data } = await api.get('/admin/bookings', { params });
    setBookings(data.bookings || []);
  }, [status, search]);

  useEffect(() => {
    const t = setTimeout(load, 220);
    return () => clearTimeout(t);
  }, [load]);

  const updateStatus = async (id, payload) => {
    await api.put(`/admin/bookings/${id}/status`, payload);
    setMsg('Booking updated.');
    load();
  };

  return (
    <div>
      <div className="admin-header">
        <h1>Manage <span className="gold-text">Bookings</span></h1>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: 13, color: 'var(--sand-muted)' }} />
            <input
              className="form-control"
              style={{ paddingLeft: 34, width: 240 }}
              placeholder="Search ID, name, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className="form-control" style={{ width: 160 }} value={status} onChange={(e) => setStatus(e.target.value)}>
            {['All', 'Pending', 'Confirmed', 'Cancelled', 'Completed'].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {msg && <div className="alert alert-success" style={{ marginBottom: 16 }}>{msg}</div>}

      <div className="table-wrap">
        <table className="luxury-table">
          <thead>
            <tr>
              <th>Booking ID</th>
              <th>Customer</th>
              <th>Room</th>
              <th>Dates / Guests</th>
              <th>Amount</th>
              <th>Booking Status</th>
              <th>Payment Status</th>
            </tr>
          </thead>
          <tbody>
            {bookings.length === 0 ? (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: 30, color: 'var(--sand-muted)' }}>No matching bookings found.</td></tr>
            ) : (
              bookings.map((b) => (
                <tr key={b._id}>
                  <td style={{ color: 'var(--gold-light)', fontWeight: 600 }}>{b.bookingId}</td>
                  <td>
                    <div>{b.customerDetails?.name}</div>
                    <small style={{ color: 'var(--sand-muted)' }}>{b.customerDetails?.email} · {b.customerDetails?.phone}</small>
                  </td>
                  <td>
                    <div>{b.roomSnapshot?.roomName}</div>
                    <small style={{ color: 'var(--sand-muted)' }}>{b.roomSnapshot?.category} ({b.roomSnapshot?.airConditioning})</small>
                  </td>
                  <td>
                    <div>{formatDate(b.checkIn)} → {formatDate(b.checkOut)}</div>
                    <small style={{ color: 'var(--sand-muted)' }}>{b.numberOfNights}N · {b.numberOfRooms}R · {b.adults}A/{b.children}C</small>
                  </td>
                  <td style={{ fontWeight: 600 }}>{formatCurrency(b.totalPrice)}</td>
                  <td>
                    <select
                      className="form-control"
                      style={{ padding: '6px 8px', fontSize: '0.8rem', minWidth: 120 }}
                      value={b.bookingStatus}
                      onChange={(e) => updateStatus(b._id, { bookingStatus: e.target.value })}
                    >
                      {['Pending', 'Confirmed', 'Cancelled', 'Completed'].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <select
                      className="form-control"
                      style={{ padding: '6px 8px', fontSize: '0.8rem', minWidth: 110 }}
                      value={b.paymentStatus}
                      onChange={(e) => updateStatus(b._id, { paymentStatus: e.target.value })}
                    >
                      {['Pending', 'Paid', 'Failed', 'Refunded'].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
