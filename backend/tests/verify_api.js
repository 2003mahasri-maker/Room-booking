// Automated end-to-end API verification for MAHALAKSHMI
const assert = require('assert');
const BASE = process.env.API_BASE || 'http://localhost:5000/api';

async function req(path, opts = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
  });
  const data = await res.json();
  return { status: res.status, data };
}

function futureDate(days) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

async function run() {
  console.log('--- MAHALAKSHMI API VERIFICATION ---');

  // 1. Health
  const health = await req('/health');
  assert.strictEqual(health.status, 200);
  assert.strictEqual(health.data.brand, 'MAHALAKSHMI');
  console.log('PASS: Health check');

  // 2. Rooms & categories
  const cats = await req('/rooms/categories');
  assert.strictEqual(cats.data.categories.length, 9);
  const allRooms = await req('/rooms');
  assert(allRooms.data.rooms.length >= 9);
  const acRoom = allRooms.data.rooms.find((r) => r.category === 'AC Deluxe Room');
  const nonAcRoom = allRooms.data.rooms.find((r) => r.category === 'Non-AC Standard Room');
  const suiteRoom = allRooms.data.rooms.find((r) => r.category === 'Luxury Suite');
  assert(acRoom && nonAcRoom && suiteRoom, 'Expected AC Deluxe, Non-AC Standard, and Luxury Suite');
  console.log(`PASS: All 9 room categories loaded (${allRooms.data.rooms.length} rooms)`);

  // 3. AC / Non-AC filter
  const nonAcOnly = await req('/rooms?airConditioning=Non-AC');
  assert(nonAcOnly.data.rooms.length >= 2 && nonAcOnly.data.rooms.every((r) => r.airConditioning === 'Non-AC'));
  console.log(`PASS: AC / Non-AC filter (${nonAcOnly.data.rooms.length} Non-AC rooms)`);

  // 4. Price calculation (nights, multi-room, extra bed, meals, promo code)
  const checkIn = futureDate(40);
  const checkOut = futureDate(42); // 2 nights
  const calc = await req('/bookings/calculate-price', {
    method: 'POST',
    body: JSON.stringify({
      roomId: acRoom._id,
      checkIn,
      checkOut,
      adults: 2,
      children: 0,
      numberOfRooms: 2,
      extraBed: true,
      extraBedCount: 1,
      meals: { breakfast: true, lunch: false, dinner: true },
      earlyCheckIn: true,
      promoCode: 'ROYAL10',
    }),
  });
  assert.strictEqual(calc.status, 200);
  const bd = calc.data.breakdown;
  assert.strictEqual(bd.numberOfNights, 2);
  assert.strictEqual(bd.roomTotal, acRoom.pricePerNight * 2 * 2);
  assert.strictEqual(bd.extraBedTotal, acRoom.extraBedPrice * 2);
  assert(bd.breakfastTotal > 0 && bd.dinnerTotal > 0);
  assert(bd.serviceTotal > 0);
  assert(bd.discount > 0 && bd.appliedPromo === 'ROYAL10');
  assert(bd.tax > 0);
  assert.strictEqual(bd.totalPrice, bd.subtotal - bd.discount + bd.tax);
  console.log(`PASS: Backend price engine verified (Total: ₹${bd.totalPrice})`);

  // 5. Invalid date rejection
  const badDate = await req('/bookings/calculate-price', {
    method: 'POST',
    body: JSON.stringify({ roomId: acRoom._id, checkIn: futureDate(10), checkOut: futureDate(10) }),
  });
  assert.strictEqual(badDate.status, 400);
  console.log('PASS: Invalid date check rejected');

  // 6. Guest & Admin Login
  const adminLogin = await req('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'admin@mahalakshmihotel.com', password: 'Admin@123' }),
  });
  assert.strictEqual(adminLogin.status, 200);
  const adminToken = adminLogin.data.token;

  const guestLogin = await req('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'guest@mahalakshmihotel.com', password: 'Guest@123' }),
  });
  assert.strictEqual(guestLogin.status, 200);
  const guestToken = guestLogin.data.token;
  console.log('PASS: Admin & Customer JWT login');

  // 7. Create AC & Non-AC bookings & verify double-booking prevention
  const bIn = futureDate(70);
  const bOut = futureDate(72);

  // Suite has totalUnits: 2 -> fire 3 simultaneous booking requests for 1 unit each!
  const makePayload = (roomId, tag) => ({
    roomId,
    customerDetails: { name: `Test Guest ${tag}`, email: `test${tag}@example.com`, phone: '9876543210' },
    checkIn: bIn,
    checkOut: bOut,
    adults: 2,
    children: 0,
    numberOfRooms: 1,
    paymentMethod: 'Pay at Hotel',
  });

  const concurrent = await Promise.all([
    req('/bookings', { method: 'POST', headers: { Authorization: `Bearer ${guestToken}` }, body: JSON.stringify(makePayload(suiteRoom._id, 'A')) }),
    req('/bookings', { method: 'POST', headers: { Authorization: `Bearer ${guestToken}` }, body: JSON.stringify(makePayload(suiteRoom._id, 'B')) }),
    req('/bookings', { method: 'POST', headers: { Authorization: `Bearer ${guestToken}` }, body: JSON.stringify(makePayload(suiteRoom._id, 'C')) }),
  ]);

  const created = concurrent.filter((r) => r.status === 201);
  const rejected = concurrent.filter((r) => r.status === 409);
  assert.strictEqual(created.length, suiteRoom.totalUnits, `Expected ${suiteRoom.totalUnits} created, got ${created.length}`);
  assert.strictEqual(rejected.length, 1, `Expected 1 double-booking blocked (409), got ${rejected.length}`);
  console.log(`PASS: Concurrent atomic double-booking prevention (${created.length} accepted, ${rejected.length} blocked with 409)`);

  // Non-AC booking
  const nonAcBooking = await req('/bookings', {
    method: 'POST',
    headers: { Authorization: `Bearer ${guestToken}` },
    body: JSON.stringify(makePayload(nonAcRoom._id, 'NonAC')),
  });
  assert.strictEqual(nonAcBooking.status, 201);
  console.log(`PASS: Non-AC booking created (${nonAcBooking.data.booking.bookingId})`);

  // 8. Cancel one suite booking and verify slot reopens
  const firstId = created[0].data.booking._id;
  const cancelled = await req(`/bookings/${firstId}/cancel`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${guestToken}` },
    body: JSON.stringify({ reason: 'Automated test cleanup' }),
  });
  assert.strictEqual(cancelled.status, 200);
  assert.strictEqual(cancelled.data.booking.bookingStatus, 'Cancelled');

  const reopen = await req(`/rooms/${suiteRoom._id}/availability?checkIn=${bIn}&checkOut=${bOut}&numberOfRooms=1`);
  assert.strictEqual(reopen.data.available, true);
  console.log('PASS: Booking cancellation reopened availability');

  // 9. Admin stats & protected route enforcement
  const unauthAdmin = await req('/admin/stats', { headers: { Authorization: `Bearer ${guestToken}` } });
  assert.strictEqual(unauthAdmin.status, 403);
  const adminStats = await req('/admin/stats', { headers: { Authorization: `Bearer ${adminToken}` } });
  assert.strictEqual(adminStats.status, 200);
  assert(adminStats.data.stats.totalRooms >= 9);
  console.log('PASS: Admin RBAC & Dashboard stats');

  // 10. Clean up test bookings from MongoDB
  const mongoose = require('mongoose');
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mahalakshmi_hotel');
  const Booking = require('../models/Booking');
  const Payment = require('../models/Payment');
  const testIds = [...created.map((c) => c.data.booking._id), nonAcBooking.data.booking._id];
  await Booking.deleteMany({ _id: { $in: testIds } });
  await Payment.deleteMany({ booking: { $in: testIds } });
  await mongoose.disconnect();
  console.log('PASS: Cleaned up test records');

  console.log('--- ALL VERIFICATION CHECKS PASSED ---');
}

run().catch((err) => {
  console.error('VERIFICATION FAILED:', err);
  process.exit(1);
});
