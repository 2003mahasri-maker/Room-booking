import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Calendar, Users, BedDouble, Wind } from 'lucide-react';
import { roomService } from '../services/roomService';
import { toDateInputValue, addDays } from '../utils/format';

export default function BookingSearch({ initialValues = {} }) {
  const navigate = useNavigate();
  const today = toDateInputValue(new Date());
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    checkIn: initialValues.checkIn || today,
    checkOut: initialValues.checkOut || addDays(today, 2),
    adults: initialValues.adults || 2,
    children: initialValues.children || 0,
    rooms: initialValues.rooms || 1,
    airConditioning: initialValues.airConditioning || 'All',
    category: initialValues.category || 'All',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    roomService
      .getCategories()
      .then((d) => setCategories(d.categories || []))
      .catch(() => {});
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.checkIn || !form.checkOut || new Date(form.checkOut) <= new Date(form.checkIn)) {
      setError('Check-out date must be after check-in date.');
      return;
    }
    setError('');
    const params = new URLSearchParams();
    Object.entries(form).forEach(([k, v]) => {
      if (v !== '' && v !== 'All') params.set(k, String(v));
    });
    navigate(`/rooms?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-card"
      style={{
        padding: '22px 24px',
        border: '1px solid var(--border-gold-strong)',
        background: 'rgba(14, 11, 8, 0.84)',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: 14,
          alignItems: 'end',
        }}
      >
        <div className="form-group">
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <Calendar size={12} /> Check-in
          </label>
          <input
            type="date"
            className="form-control"
            min={today}
            value={form.checkIn}
            onChange={(e) => {
              const nextIn = e.target.value;
              setForm((prev) => ({
                ...prev,
                checkIn: nextIn,
                checkOut: prev.checkOut <= nextIn ? addDays(nextIn, 1) : prev.checkOut,
              }));
            }}
          />
        </div>

        <div className="form-group">
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <Calendar size={12} /> Check-out
          </label>
          <input
            type="date"
            className="form-control"
            min={addDays(form.checkIn, 1)}
            value={form.checkOut}
            onChange={(e) => setForm({ ...form, checkOut: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <Users size={12} /> Adults
          </label>
          <select
            className="form-control"
            value={form.adults}
            onChange={(e) => setForm({ ...form, adults: Number(e.target.value) })}
          >
            {[1, 2, 3, 4, 5, 6, 8].map((n) => (
              <option key={n} value={n}>{n} Adult{n > 1 ? 's' : ''}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Children</label>
          <select
            className="form-control"
            value={form.children}
            onChange={(e) => setForm({ ...form, children: Number(e.target.value) })}
          >
            {[0, 1, 2, 3, 4].map((n) => (
              <option key={n} value={n}>{n} Child{n !== 1 ? 'ren' : ''}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <BedDouble size={12} /> Rooms
          </label>
          <select
            className="form-control"
            value={form.rooms}
            onChange={(e) => setForm({ ...form, rooms: Number(e.target.value) })}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>{n} Room{n > 1 ? 's' : ''}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <Wind size={12} /> Climate
          </label>
          <select
            className="form-control"
            value={form.airConditioning}
            onChange={(e) => setForm({ ...form, airConditioning: e.target.value })}
          >
            <option value="All">AC &amp; Non-AC</option>
            <option value="AC">AC Only</option>
            <option value="Non-AC">Non-AC Only</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Category</label>
          <select
            className="form-control"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            <option value="All">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <button type="submit" className="btn btn-gold" style={{ height: 46 }}>
          <Search size={16} /> Search Rooms
        </button>
      </div>
      {error && (
        <p style={{ color: '#fca5a5', fontSize: '0.82rem', marginTop: 10 }}>{error}</p>
      )}
    </form>
  );
}
