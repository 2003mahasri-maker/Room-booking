import { useState, useEffect } from 'react';
import { Check, X, Trash2, Star } from 'lucide-react';
import api from '../../services/api';
import { formatDate } from '../../utils/format';

export default function ManageReviews() {
  const [reviews, setReviews] = useState([]);

  const load = () => api.get('/reviews/admin/all').then((r) => setReviews(r.data.reviews || []));
  useEffect(() => { load(); }, []);

  const setStatus = async (id, approvalStatus) => {
    await api.put(`/reviews/${id}/status`, { approvalStatus });
    load();
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    await api.delete(`/reviews/${id}`);
    load();
  };

  return (
    <div>
      <div className="admin-header">
        <h1>Manage <span className="gold-text">Reviews</span></h1>
      </div>

      <div className="table-wrap">
        <table className="luxury-table">
          <thead>
            <tr><th>Guest</th><th>Rating</th><th>Review</th><th>Date</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {reviews.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: 30, color: 'var(--sand-muted)' }}>No guest reviews submitted yet.</td></tr>
            ) : (
              reviews.map((r) => (
                <tr key={r._id}>
                  <td style={{ fontWeight: 600 }}>{r.customerName}</td>
                  <td>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--gold-light)' }}>
                      <Star size={14} fill="#D4AF37" /> {r.rating}/5
                    </span>
                  </td>
                  <td style={{ maxWidth: 320 }}>{r.comment}</td>
                  <td>{formatDate(r.createdAt)}</td>
                  <td><span className={`badge badge-${r.approvalStatus?.toLowerCase()}`}>{r.approvalStatus}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" onClick={() => setStatus(r._id, 'Approved')} className="btn btn-outline btn-sm" style={{ padding: '6px 9px' }} title="Approve"><Check size={14} /></button>
                      <button type="button" onClick={() => setStatus(r._id, 'Rejected')} className="btn btn-ghost btn-sm" style={{ padding: '6px 9px' }} title="Reject"><X size={14} /></button>
                      <button type="button" onClick={() => remove(r._id)} className="btn btn-danger btn-sm" style={{ padding: '6px 9px' }} title="Delete"><Trash2 size={14} /></button>
                    </div>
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
