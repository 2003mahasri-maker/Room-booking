import { useState, useEffect } from 'react';
import { Plus, Edit3, Trash2, X } from 'lucide-react';
import { roomService } from '../../services/roomService';
import { formatCurrency } from '../../utils/format';

const EMPTY = {
  roomNumber: '',
  roomName: '',
  category: 'AC Deluxe Room',
  airConditioning: 'AC',
  bedType: 'King',
  numberOfBeds: 1,
  maxAdults: 2,
  maxChildren: 1,
  roomSize: '390 sq ft',
  description: '',
  facilities: 'Air Conditioning, Free Wi-Fi, Television, Attached Bathroom, Hot Water, 24/7 Room Service',
  pricePerNight: 4800,
  extraBedPrice: 1200,
  breakfastAvailable: true,
  totalUnits: 2,
  status: 'available',
  images: '/images/rooms/deluxe-room.jpg',
};

export default function ManageRooms() {
  const [rooms, setRooms] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editing, setEditing] = useState(null); // null | 'new' | roomObj
  const [form, setForm] = useState(EMPTY);
  const [files, setFiles] = useState([]);
  const [msg, setMsg] = useState('');

  const load = async () => {
    const [rData, cData] = await Promise.all([
      roomService.getRooms({ includeAll: 'true' }),
      roomService.getCategories(),
    ]);
    setRooms(rData.rooms || []);
    setCategories(cData.categories || []);
  };

  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    setForm(EMPTY);
    setFiles([]);
    setEditing('new');
  };

  const openEdit = (room) => {
    setForm({
      ...room,
      facilities: (room.facilities || []).join(', '),
      images: (room.images || []).join(', '),
    });
    setFiles([]);
    setEditing(room);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === '_id' || k === '__v' || k === 'createdAt' || k === 'updatedAt' || k === 'availableUnits' || k === 'reservationLock' || k === 'reservationLockOwner') return;
        if (k === 'facilities' || k === 'images') {
          fd.append(k, JSON.stringify(String(v).split(',').map((s) => s.trim()).filter(Boolean)));
        } else {
          fd.append(k, String(v));
        }
      });
      for (const f of files) fd.append('images', f);

      if (editing === 'new') {
        await roomService.createRoom(fd);
        setMsg('Room added successfully.');
      } else {
        await roomService.updateRoom(editing._id, fd);
        setMsg('Room updated successfully.');
      }
      setEditing(null);
      load();
    } catch (err) {
      setMsg(`Error: ${err.message}`);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this room permanently?')) return;
    await roomService.deleteRoom(id);
    setMsg('Room deleted.');
    load();
  };

  return (
    <div>
      <div className="admin-header">
        <h1>Manage <span className="gold-text">Rooms</span></h1>
        <button type="button" onClick={openNew} className="btn btn-gold btn-sm">
          <Plus size={15} /> Add New Room
        </button>
      </div>

      {msg && <div className={`alert ${msg.startsWith('Error') ? 'alert-error' : 'alert-success'}`} style={{ marginBottom: 16 }}>{msg}</div>}

      <div className="table-wrap">
        <table className="luxury-table">
          <thead>
            <tr>
              <th>Room</th>
              <th>Category</th>
              <th>AC</th>
              <th>Bed / Capacity</th>
              <th>Price / Night</th>
              <th>Units</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rooms.map((r) => (
              <tr key={r._id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <img src={r.images?.[0] || '/images/rooms/standard-room.jpg'} alt={r.roomName} style={{ width: 52, height: 38, borderRadius: 6, objectFit: 'cover' }} />
                    <div>
                      <strong style={{ color: 'var(--warm-ivory)' }}>{r.roomName}</strong>
                      <div style={{ fontSize: '0.74rem', color: 'var(--sand-muted)' }}>No. {r.roomNumber}</div>
                    </div>
                  </div>
                </td>
                <td>{r.category}</td>
                <td><span className={`badge ${r.airConditioning === 'AC' ? 'badge-ac' : 'badge-nonac'}`}>{r.airConditioning}</span></td>
                <td>{r.numberOfBeds} {r.bedType} · {r.maxAdults}A/{r.maxChildren}C</td>
                <td style={{ color: 'var(--gold-light)', fontWeight: 600 }}>{formatCurrency(r.pricePerNight)}</td>
                <td>{r.totalUnits}</td>
                <td><span className={`badge badge-${r.status}`}>{r.status}</span></td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button type="button" onClick={() => openEdit(r)} className="btn btn-outline btn-sm" style={{ padding: '6px 10px' }}><Edit3 size={13} /></button>
                    <button type="button" onClick={() => handleDelete(r._id)} className="btn btn-danger btn-sm" style={{ padding: '6px 10px' }}><Trash2 size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="modal-backdrop" onClick={() => setEditing(null)}>
          <form className="modal-panel" style={{ maxWidth: 740 }} onClick={(e) => e.stopPropagation()} onSubmit={handleSave}>
            <button type="button" onClick={() => setEditing(null)} style={{ position: 'absolute', top: 18, right: 18, color: 'var(--sand-muted)' }}><X size={20} /></button>
            <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--gold-light)', marginBottom: 18 }}>
              {editing === 'new' ? 'Add New Room' : `Edit ${editing.roomName}`}
            </h2>
            <div className="grid-2" style={{ gap: 12 }}>
              <div className="form-group"><label className="form-label">Room Number *</label><input className="form-control" required value={form.roomNumber} onChange={(e) => setForm({ ...form, roomNumber: e.target.value })} /></div>
              <div className="form-group"><label className="form-label">Room Name *</label><input className="form-control" required value={form.roomName} onChange={(e) => setForm({ ...form, roomName: e.target.value })} /></div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-control" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">AC / Non-AC</label>
                <select className="form-control" value={form.airConditioning} onChange={(e) => setForm({ ...form, airConditioning: e.target.value })}>
                  <option value="AC">AC</option>
                  <option value="Non-AC">Non-AC</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Bed Type</label>
                <select className="form-control" value={form.bedType} onChange={(e) => setForm({ ...form, bedType: e.target.value })}>
                  {['Single', 'Double', 'Queen', 'King'].map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Number of Beds</label><input type="number" className="form-control" min={1} value={form.numberOfBeds} onChange={(e) => setForm({ ...form, numberOfBeds: Number(e.target.value) })} /></div>
              <div className="form-group"><label className="form-label">Max Adults</label><input type="number" className="form-control" min={1} value={form.maxAdults} onChange={(e) => setForm({ ...form, maxAdults: Number(e.target.value) })} /></div>
              <div className="form-group"><label className="form-label">Max Children</label><input type="number" className="form-control" min={0} value={form.maxChildren} onChange={(e) => setForm({ ...form, maxChildren: Number(e.target.value) })} /></div>
              <div className="form-group"><label className="form-label">Price / Night (₹)</label><input type="number" className="form-control" min={0} required value={form.pricePerNight} onChange={(e) => setForm({ ...form, pricePerNight: Number(e.target.value) })} /></div>
              <div className="form-group"><label className="form-label">Extra Bed Price (₹)</label><input type="number" className="form-control" min={0} value={form.extraBedPrice} onChange={(e) => setForm({ ...form, extraBedPrice: Number(e.target.value) })} /></div>
              <div className="form-group"><label className="form-label">Room Size</label><input className="form-control" value={form.roomSize} onChange={(e) => setForm({ ...form, roomSize: e.target.value })} /></div>
              <div className="form-group"><label className="form-label">Total Units</label><input type="number" className="form-control" min={1} value={form.totalUnits} onChange={(e) => setForm({ ...form, totalUnits: Number(e.target.value) })} /></div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-control" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="available">Available</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="unavailable">Unavailable</option>
                </select>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 22 }}>
                <input type="checkbox" checked={form.breakfastAvailable} onChange={(e) => setForm({ ...form, breakfastAvailable: e.target.checked })} /> Breakfast Available
              </label>
            </div>
            <div className="form-group" style={{ marginTop: 12 }}><label className="form-label">Description *</label><textarea className="form-control" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <div className="form-group" style={{ marginTop: 12 }}><label className="form-label">Facilities (comma-separated)</label><input className="form-control" value={form.facilities} onChange={(e) => setForm({ ...form, facilities: e.target.value })} /></div>
            <div className="form-group" style={{ marginTop: 12 }}><label className="form-label">Image URLs (comma-separated)</label><input className="form-control" value={form.images} onChange={(e) => setForm({ ...form, images: e.target.value })} /></div>
            <div className="form-group" style={{ marginTop: 12 }}><label className="form-label">Upload Room Photos</label><input type="file" multiple accept="image/*" className="form-control" onChange={(e) => setFiles(Array.from(e.target.files || []))} /></div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
              <button type="button" onClick={() => setEditing(null)} className="btn btn-ghost btn-sm">Cancel</button>
              <button type="submit" className="btn btn-gold btn-sm">Save Room</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
