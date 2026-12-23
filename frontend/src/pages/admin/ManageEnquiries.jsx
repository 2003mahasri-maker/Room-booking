import { useState, useEffect } from 'react';
import { Trash2 } from 'lucide-react';
import api from '../../services/api';
import { formatDate } from '../../utils/format';

export default function ManageEnquiries() {
  const [enquiries, setEnquiries] = useState([]);

  const load = () => api.get('/enquiries').then((r) => setEnquiries(r.data.enquiries || []));
  useEffect(() => { load(); }, []);

  const updateStatus = async (id, enquiryStatus) => {
    await api.put(`/enquiries/${id}`, { enquiryStatus });
    load();
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this enquiry?')) return;
    await api.delete(`/enquiries/${id}`);
    load();
  };

  return (
    <div>
      <div className="admin-header">
        <h1>Guest <span className="gold-text">Enquiries</span></h1>
      </div>

      <div className="table-wrap">
        <table className="luxury-table">
          <thead>
            <tr><th>Guest</th><th>Subject</th><th>Message</th><th>Date</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody>
            {enquiries.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: 30, color: 'var(--sand-muted)' }}>No enquiries yet.</td></tr>
            ) : (
              enquiries.map((eq) => (
                <tr key={eq._id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{eq.name}</div>
                    <small style={{ color: 'var(--sand-muted)' }}>{eq.email} · {eq.phone}</small>
                  </td>
                  <td>{eq.subject}</td>
                  <td style={{ maxWidth: 300 }}>{eq.message}</td>
                  <td>{formatDate(eq.createdAt)}</td>
                  <td>
                    <select className="form-control" style={{ padding: '6px 8px', fontSize: '0.8rem' }} value={eq.enquiryStatus} onChange={(e) => updateStatus(eq._id, e.target.value)}>
                      <option value="New">New</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </td>
                  <td>
                    <button type="button" onClick={() => remove(eq._id)} className="btn btn-danger btn-sm" style={{ padding: '6px 9px' }}>
                      <Trash2 size={13} />
                    </button>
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
