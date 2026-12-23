import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowUpDown, BedDouble } from 'lucide-react';
import { roomService } from '../services/roomService';
import RoomCard from '../components/RoomCard';
import RoomFilters from '../components/RoomFilters';
import { RoomCardSkeleton } from '../components/Skeleton';

const defaultFilters = {
  search: '',
  checkIn: '',
  checkOut: '',
  airConditioning: 'All',
  category: 'All',
  bedType: 'All',
  minPrice: '',
  maxPrice: '',
  adults: '',
  children: '',
  rooms: '1',
  breakfast: '',
  facilities: '',
  sort: 'recommended',
};

export default function Rooms() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState(() => ({
    ...defaultFilters,
    search: searchParams.get('search') || '',
    checkIn: searchParams.get('checkIn') || '',
    checkOut: searchParams.get('checkOut') || '',
    airConditioning: searchParams.get('airConditioning') || 'All',
    category: searchParams.get('category') || 'All',
    bedType: searchParams.get('bedType') || 'All',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    adults: searchParams.get('adults') || '',
    children: searchParams.get('children') || '',
    rooms: searchParams.get('rooms') || '1',
    breakfast: searchParams.get('breakfast') || '',
    facilities: searchParams.get('facilities') || '',
    sort: searchParams.get('sort') || 'recommended',
  }));

  useEffect(() => {
    roomService.getCategories().then((d) => setCategories(d.categories || [])).catch(() => {});
  }, []);

  const fetchRooms = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      Object.entries(filters).forEach(([k, v]) => {
        if (v !== '' && v !== 'All') params[k] = v;
      });
      const data = await roomService.getRooms(params);
      setRooms(data.rooms || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const t = setTimeout(() => {
      fetchRooms();
      const sp = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => {
        if (v !== '' && v !== 'All' && !(k === 'rooms' && v === '1') && !(k === 'sort' && v === 'recommended')) {
          sp.set(k, v);
        }
      });
      setSearchParams(sp, { replace: true });
    }, 240);
    return () => clearTimeout(t);
  }, [filters, fetchRooms, setSearchParams]);

  return (
    <div>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Luxury Collection</span>
          <h1>
            Rooms &amp; <span className="gold-text">Suites</span>
          </h1>
          <p>
            Search live room availability across all 9 AC &amp; Non-AC categories with real-time
            filtering and transparent dynamic pricing.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="rooms-layout" style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 28, alignItems: 'start' }}>
            <RoomFilters
              filters={filters}
              setFilters={setFilters}
              categories={categories}
              onReset={() => setFilters(defaultFilters)}
            />

            <div>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  marginBottom: 22,
                }}
              >
                <div style={{ color: 'var(--ivory-soft)', fontSize: '0.92rem' }}>
                  Showing <strong style={{ color: 'var(--gold-light)' }}>{rooms.length}</strong> available room{rooms.length !== 1 ? 's' : ''}
                  {filters.checkIn && filters.checkOut && (
                    <span style={{ color: 'var(--sand-muted)' }}>
                      {' '}for {filters.checkIn} → {filters.checkOut}
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <ArrowUpDown size={15} color="#D4AF37" />
                  <select
                    className="form-control"
                    style={{ width: 'auto', minWidth: 185, padding: '8px 12px' }}
                    value={filters.sort}
                    onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
                  >
                    <option value="recommended">Recommended</option>
                    <option value="popular">Most Popular</option>
                    <option value="price_asc">Lowest Price First</option>
                    <option value="price_desc">Highest Price First</option>
                  </select>
                </div>
              </div>

              {error && <div className="alert alert-error" style={{ marginBottom: 20 }}>{error}</div>}

              {loading ? (
                <div className="grid-2">
                  {[1, 2, 3, 4].map((i) => <RoomCardSkeleton key={i} />)}
                </div>
              ) : rooms.length === 0 ? (
                <div className="glass-card" style={{ padding: 54, textAlign: 'center' }}>
                  <BedDouble size={40} color="#D4AF37" style={{ margin: '0 auto 14px', opacity: 0.7 }} />
                  <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 8 }}>No Matching Rooms Found</h3>
                  <p style={{ color: 'var(--sand-muted)', marginBottom: 20 }}>
                    Try adjusting your dates, AC/Non-AC preference, price range, or guest count.
                  </p>
                  <button type="button" onClick={() => setFilters(defaultFilters)} className="btn btn-gold btn-sm">
                    Clear All Filters
                  </button>
                </div>
              ) : (
                <div className="grid-2">
                  {rooms.map((room) => (
                    <RoomCard key={room._id} room={room} searchParams={filters} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <style>{`
        @media (max-width: 960px) {
          .rooms-layout { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
