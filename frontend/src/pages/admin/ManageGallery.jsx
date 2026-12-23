import { useState, useEffect } from 'react';
import { Upload, Trash2 } from 'lucide-react';
import api from '../../services/api';

const CATS = ['Room Gallery', 'Hotel Interior', 'Hotel Exterior', 'Restaurant', 'Swimming Pool', 'Events', 'Promotional Videos'];

export default function ManageGallery() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', category: 'Room Gallery', mediaType: 'image', mediaUrl: '' });
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState('');

  const load = () => api.get('/gallery').then((r) => setItems(r.data.items || []));
  useEffect(() => { load(); }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (file) fd.append('media', file);
      await api.post('/gallery', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setMsg('Media uploaded successfully.');
      setForm({ title: '', description: '', category: 'Room Gallery', mediaType: 'image', mediaUrl: '' });
      setFile(null);
      load();
    } catch (err) {
      setMsg(`Error: ${err.message}`);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this media item?')) return;
    await api.delete(`/gallery/${id}`);
    load();
  };

  return (
    <div>
      <div className="admin-header">
        <h1>Manage <span className="gold-text">Gallery &amp; Videos</span></h1>
      </div>

      <form onSubmit={handleUpload} className="glass-card" style={{ padding: 24, marginBottom: 28 }}>
        <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--gold-light)', marginBottom: 14 }}>Upload Image / Video</h3>
        {msg && <div className={`alert ${msg.startsWith('Error') ? 'alert-error' : 'alert-success'}`} style={{ marginBottom: 12 }}>{msg}</div>}
        <div className="grid-3" style={{ gap: 12 }}>
          <div className="form-group"><label className="form-label">Title *</label><input className="form-control" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select className="form-control" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Media Type</label>
            <select className="form-control" value={form.mediaType} onChange={(e) => setForm({ ...form, mediaType: e.target.value })}>
              <option value="image">Image</option>
              <option value="video">Video</option>
            </select>
          </div>
          <div className="form-group"><label className="form-label">Upload File (Cloudinary / Local)</label><input type="file" accept="image/*,video/*" className="form-control" onChange={(e) => setFile(e.target.files?.[0] || null)} /></div>
          <div className="form-group"><label className="form-label">Or Paste Media URL</label><input className="form-control" placeholder="https://..." value={form.mediaUrl} onChange={(e) => setForm({ ...form, mediaUrl: e.target.value })} /></div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button type="submit" className="btn btn-gold" style={{ width: '100%' }}><Upload size={15} /> Add Media</button>
          </div>
        </div>
      </form>

      <div className="grid-4">
        {items.map((item) => (
          <div key={item._id} className="luxury-card" style={{ overflow: 'hidden' }}>
            {item.mediaType === 'video' ? (
              <video src={item.mediaUrl} style={{ width: '100%', height: 150, objectFit: 'cover' }} muted />
            ) : (
              <img src={item.mediaUrl} alt={item.title} style={{ width: '100%', height: 150, objectFit: 'cover' }} />
            )}
            <div style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <div>
                <div style={{ fontSize: '0.86rem', fontWeight: 600 }}>{item.title}</div>
                <small style={{ color: 'var(--sand-muted)' }}>{item.category}</small>
              </div>
              <button type="button" onClick={() => handleDelete(item._id)} className="btn btn-danger btn-sm" style={{ padding: '6px 9px' }}>
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
