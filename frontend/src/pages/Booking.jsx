import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { roomService } from '../services/roomService';
import api from '../services/api';
import BookingForm from '../components/BookingForm';

export default function Booking() {
  const [searchParams] = useSearchParams();
  const [rooms, setRooms] = useState([]);
  const [services, setServices] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      roomService.getRooms(),
      api.get('/services').then((r) => r.data),
      api.get('/packages').then((r) => r.data),
    ])
      .then(([rData, sData, pData]) => {
        setRooms(rData.rooms || []);
        setServices(sData.services || []);
        setPackages(pData.packages || []);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Direct Reservation</span>
          <h1>
            Reserve Your <span className="gold-text">Stay</span>
          </h1>
          <p>
            Complete your reservation with real-time MongoDB availability validation, dynamic
            backend price breakdown, and instant booking confirmation ID.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {loading ? (
            <div className="grid-2">
              <div className="skeleton" style={{ height: 520 }} />
              <div className="skeleton" style={{ height: 340 }} />
            </div>
          ) : (
            <BookingForm
              rooms={rooms}
              services={services}
              packages={packages}
              initialRoomId={searchParams.get('roomId') || ''}
              initialPackageId={searchParams.get('packageId') || ''}
              initialDates={{
                checkIn: searchParams.get('checkIn') || '',
                checkOut: searchParams.get('checkOut') || '',
                adults: searchParams.get('adults') || 2,
                children: searchParams.get('children') || 0,
                rooms: searchParams.get('rooms') || 1,
              }}
            />
          )}
        </div>
      </section>
    </div>
  );
}
