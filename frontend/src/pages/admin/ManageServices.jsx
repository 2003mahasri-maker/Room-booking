import { useState, useEffect } from 'react';
import { Plus, Edit3, Trash2, X } from 'lucide-react';
import api from '../../services/api';
import { formatCurrency } from '../../utils/format';

const EMPTY = { name: '', code: '', description: '', price: 1000, pricingType: 'per_stay', icon: 'Sparkles', availability: true, status: 'active' };

export default function ManageServices() {
  const [services, setServices] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const load = () => api.get('/services', { params: { includeAll: true } }).then((r) => setServices(r.data.services || []));
  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (editing === 'new') await api.post('/services', form);
    else await api.put(`/services/${editing._id}`, form);
    setEditing(null);
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this service?')) return;
    await api.delete(`/services/${id}`);
    load();
  };

  return (
    <div>
      <div className="admin-header">
        <h1>Manage <span className="gold-text">Services</span></h1>
        <button type="button" className="btn btn-gold btn-sm" onClick={() => { setForm(EMPTY); setEditing('new'); }}>
          <Plus size={15} /> Add Service
        </button>
      </div>

      <div className="table-wrap">
        <table className="luxury-table">
          <thead>
            <tr><th>Name</th><th>Description</th><th>Price</th><th>Billing</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {services.map((s) => (
              <tr key={s._id}>
                <td style={{ fontWeight: 600, color: 'var(--warm-ivory)' }}>{s.name}</td>
                <td style={{ maxWidth: 280 }}>{s.description}</td>
                <td style={{ color: 'var(--gold-light)', fontWeight: 600 }}>{formatCurrency(s.price)}</td>
                <td>{s.pricingType?.replace(/_/g, ' ')}</td>
                <td><span className={`badge badge-${s.status}`}>{s.status}</span></td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button type="button" className="btn btn-outline btn-sm" style={{ padding: '6px 10px' }} onClick={() => { setForm(s); setEditing(s); }}><Edit3 size={13} /></button>
                    <button type="button" className="btn btn-danger btn-sm" style={{ padding: '6px 10px' }} onClick={() => handleDelete(s._id)}><Trash2 size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="modal-backdrop" onClick={() => setEditing(null)}>
          <form className="modal-panel" onClick={(e) => e.stopPropagation()} onSubmit={handleSave}>
            <button type="button" onClick={() => setEditing(null)} style={{ position: 'absolute', top: 18, right: 18, color: 'var(--sand-muted)' }}><X size={20} /></button>
            <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--gold-light)', marginBottom: 16 }}>
              {editing === 'new' ? 'Add Service' : 'Edit Service'}
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-group"><label className="form-label">Service Name *</label><input className="form-control" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div className="form-group"><label className="form-label">Description *</label><textarea className="form-control" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              <div className="grid-2" style={{ gap: 12 }}>
                <div className="form-group"><label className="form-label">Price (₹)</label><input type="number" className="form-control" min={0} required value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} /></div>
                <div className="form-group">
                  <label className="form-label">Billing Basis</label>
                  <select className="form-control" value={form.pricingType} onChange={(e) => setForm({ ...form, pricingType: e.target.value })}>
                    <option value="per_stay">Per Stay</option>
                    <option value="per_night">Per Night</option>
                    <option value="per_person">Per Person</option>
                    <option value="per_person_per_night">Per Person Per Night</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select className="form-control" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 22 }}>
                  <input type="checkbox" checked={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.checked })} /> Available
                </label>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
                <button type="button" onClick={() => setEditing(null)} className="btn btn-ghost btn-sm">Cancel</button>
                <button type="submit" className="btn btn-gold btn-sm">Save Service</button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
