import { useState, useEffect } from 'react';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/format';

export default function ManageCustomers() {
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    api.get('/admin/customers').then((r) => setCustomers(r.data.customers || []));
  }, []);

  return (
    <div>
      <div className="admin-header">
        <h1>Manage <span className="gold-text">Customers</span></h1>
        <span className="badge badge-gold">{customers.length} Registered</span>
      </div>

      <div className="table-wrap">
        <table className="luxury-table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Joined</th>
              <th>Bookings</th>
              <th>Total Spent</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c._id}>
                <td style={{ fontWeight: 600, color: 'var(--warm-ivory)' }}>{c.name}</td>
                <td>{c.email}</td>
                <td>{c.phone || '—'}</td>
                <td>{formatDate(c.createdAt)}</td>
                <td>{c.bookingCount || 0}</td>
                <td style={{ color: 'var(--gold-light)', fontWeight: 600 }}>{formatCurrency(c.totalSpent || 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
