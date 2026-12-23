import { useState, useEffect } from 'react';
import { Plus, Edit3, Trash2, X } from 'lucide-react';
import api from '../../services/api';
import { formatCurrency } from '../../utils/format';

const EMPTY = { name: '', category: 'Special Offer', description: '', facilities: 'Breakfast, Pool Access', duration: '2 Nights / 3 Days', price: 12000, discount: 10, image: '/images/rooms/couple-room.jpg', status: 'active' };

export default function ManagePackages() {
  const [packages, setPackages] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const load = () => api.get('/packages', { params: { includeAll: true } }).then((r) => setPackages(r.data.packages || []));
  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (editing === 'new') await api.post('/packages', form);
    else await api.put(`/packages/${editing._id}`, form);
    setEditing(null);
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this package?')) return;
    await api.delete(`/packages/${id}`);
    load();
  };

  return (
    <div>
      <div className="admin-header">
        <h1>Manage <span className="gold-text">Packages</span></h1>
        <button type="button" className="btn btn-gold btn-sm" onClick={() => { setForm(EMPTY); setEditing('new'); }}>
          <Plus size={15} /> Create Package
        </button>
      </div>

      <div className="grid-3">
        {packages.map((p) => (
          <div key={p._id} className="luxury-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <img src={p.image || '/images/rooms/luxury-suite.jpg'} alt={p.name} style={{ width: '100%', height: 150, objectFit: 'cover', borderRadius: 10 }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="badge badge-gold">{p.discount}% Off</span>
              <span className={`badge badge-${p.status}`}>{p.status}</span>
            </div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem' }}>{p.name}</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--sand-muted)', flex: 1 }}>{p.description}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ color: 'var(--gold-light)' }}>{formatCurrency(p.price)}</strong>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className="btn btn-outline btn-sm" style={{ padding: '6px 10px' }} onClick={() => { setForm({ ...p, facilities: (p.facilities || []).join(', ') }); setEditing(p); }}><Edit3 size={13} /></button>
                <button type="button" className="btn btn-danger btn-sm" style={{ padding: '6px 10px' }} onClick={() => handleDelete(p._id)}><Trash2 size={13} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="modal-backdrop" onClick={() => setEditing(null)}>
          <form className="modal-panel" onClick={(e) => e.stopPropagation()} onSubmit={handleSave}>
            <button type="button" onClick={() => setEditing(null)} style={{ position: 'absolute', top: 18, right: 18, color: 'var(--sand-muted)' }}><X size={20} /></button>
            <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--gold-light)', marginBottom: 16 }}>
              {editing === 'new' ? 'Create Package' : 'Edit Package'}
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-group"><label className="form-label">Package Name *</label><input className="form-control" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div className="form-group"><label className="form-label">Description *</label><textarea className="form-control" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              <div className="grid-2" style={{ gap: 12 }}>
                <div className="form-group"><label className="form-label">Duration</label><input className="form-control" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} /></div>
                <div className="form-group"><label className="form-label">Price (₹)</label><input type="number" className="form-control" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} /></div>
                <div className="form-group"><label className="form-label">Discount (%)</label><input type="number" className="form-control" min={0} max={90} value={form.discount} onChange={(e) => setForm({ ...form, discount: Number(e.target.value) })} /></div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select className="form-control" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
              <div className="form-group"><label className="form-label">Facilities (comma-separated)</label><input className="form-control" value={form.facilities} onChange={(e) => setForm({ ...form, facilities: e.target.value })} /></div>
              <div className="form-group"><label className="form-label">Image URL</label><input className="form-control" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} /></div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" onClick={() => setEditing(null)} className="btn btn-ghost btn-sm">Cancel</button>
                <button type="submit" className="btn btn-gold btn-sm">Save Package</button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
