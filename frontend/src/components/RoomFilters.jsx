import { Filter, RotateCcw } from 'lucide-react';
import { toDateInputValue, addDays } from '../utils/format';

const FACILITY_OPTIONS = [
  'Air Conditioning',
  'Free Wi-Fi',
  'Television',
  'Swimming Pool',
  'Spa',
  'Restaurant',
  'Airport Pickup',
  'Free Parking',
  'Laundry',
  'Conference Hall',
];

export default function RoomFilters({ filters, setFilters, categories = [], onReset }) {
  const today = toDateInputValue(new Date());

  const toggleFacility = (fac) => {
    const current = filters.facilities ? filters.facilities.split(',').filter(Boolean) : [];
    const next = current.includes(fac)
      ? current.filter((item) => item !== fac)
      : [...current, fac];
    setFilters({ ...filters, facilities: next.join(',') });
  };

  const selectedFacs = filters.facilities ? filters.facilities.split(',').filter(Boolean) : [];

  return (
    <aside className="glass-card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', color: 'var(--gold-light)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Filter size={16} /> Filter Rooms
        </h3>
        <button
          type="button"
          onClick={onReset}
          style={{ fontSize: '0.76rem', color: 'var(--sand-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}
        >
          <RotateCcw size={13} /> Reset
        </button>
      </div>

      <div className="form-group">
        <label className="form-label">Search Keyword</label>
        <input
          type="text"
          className="form-control"
          placeholder="Suite, Deluxe, Pool..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        />
      </div>

      <div className="grid-2" style={{ gap: 10 }}>
        <div className="form-group">
          <label className="form-label">Check-in</label>
          <input
            type="date"
            className="form-control"
            min={today}
            value={filters.checkIn}
            onChange={(e) => setFilters({ ...filters, checkIn: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Check-out</label>
          <input
            type="date"
            className="form-control"
            min={filters.checkIn ? addDays(filters.checkIn, 1) : addDays(today, 1)}
            value={filters.checkOut}
            onChange={(e) => setFilters({ ...filters, checkOut: e.target.value })}
          />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">AC / Non-AC</label>
        <select
          className="form-control"
          value={filters.airConditioning}
          onChange={(e) => setFilters({ ...filters, airConditioning: e.target.value })}
        >
          <option value="All">All (AC &amp; Non-AC)</option>
          <option value="AC">AC Rooms</option>
          <option value="Non-AC">Non-AC Rooms</option>
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">Room Category</label>
        <select
          className="form-control"
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
        >
          <option value="All">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">Bed Type</label>
        <select
          className="form-control"
          value={filters.bedType}
          onChange={(e) => setFilters({ ...filters, bedType: e.target.value })}
        >
          <option value="All">Any Bed Type</option>
          <option value="Single">Single</option>
          <option value="Double">Double</option>
          <option value="Queen">Queen</option>
          <option value="King">King</option>
        </select>
      </div>

      <div className="grid-2" style={{ gap: 10 }}>
        <div className="form-group">
          <label className="form-label">Min Price (₹)</label>
          <input
            type="number"
            className="form-control"
            placeholder="0"
            min="0"
            value={filters.minPrice}
            onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Max Price (₹)</label>
          <input
            type="number"
            className="form-control"
            placeholder="20000"
            min="0"
            value={filters.maxPrice}
            onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
          />
        </div>
      </div>

      <div className="grid-2" style={{ gap: 10 }}>
        <div className="form-group">
          <label className="form-label">Adults</label>
          <input
            type="number"
            className="form-control"
            min="1"
            max="12"
            value={filters.adults}
            onChange={(e) => setFilters({ ...filters, adults: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Rooms</label>
          <input
            type="number"
            className="form-control"
            min="1"
            max="10"
            value={filters.rooms}
            onChange={(e) => setFilters({ ...filters, rooms: e.target.value })}
          />
        </div>
      </div>

      <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: '0.88rem', color: 'var(--ivory-soft)' }}>
        <input
          type="checkbox"
          checked={filters.breakfast === 'true'}
          onChange={(e) => setFilters({ ...filters, breakfast: e.target.checked ? 'true' : '' })}
          style={{ accentColor: '#D4AF37', width: 16, height: 16 }}
        />
        Breakfast Available Only
      </label>

      <div className="form-group">
        <label className="form-label">Facilities</label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {FACILITY_OPTIONS.map((fac) => {
            const active = selectedFacs.includes(fac);
            return (
              <button
                key={fac}
                type="button"
                onClick={() => toggleFacility(fac)}
                style={{
                  fontSize: '0.72rem',
                  padding: '5px 10px',
                  borderRadius: 99,
                  border: `1px solid ${active ? '#D4AF37' : 'rgba(212,175,55,0.22)'}`,
                  background: active ? 'rgba(212,175,55,0.2)' : 'rgba(255,255,255,0.02)',
                  color: active ? 'var(--gold-light)' : 'var(--sand-muted)',
                  transition: 'all 0.2s',
                }}
              >
                {fac}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
