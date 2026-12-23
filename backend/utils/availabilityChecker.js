const crypto = require('crypto');
const Room = require('../models/Room');
const Booking = require('../models/Booking');
const { parseDateOnly } = require('./priceCalculator');

/**
 * Counts how many units of a given room are already booked (Pending/Confirmed)
 * for an overlapping [checkIn, checkOut) range.
 */
const countBookedUnits = async (roomId, checkIn, checkOut, excludeBookingId = null, session = null) => {
  const start = parseDateOnly(checkIn);
  const end = parseDateOnly(checkOut);
  if (!start || !end || end <= start) return 0;

  const query = {
    room: roomId,
    bookingStatus: { $in: ['Pending', 'Confirmed'] },
    checkIn: { $lt: end },
    checkOut: { $gt: start },
  };
  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  let finder = Booking.find(query).select('numberOfRooms');
  if (session) finder = finder.session(session);
  const overlapping = await finder;

  return overlapping.reduce((sum, b) => sum + (Number(b.numberOfRooms) || 1), 0);
};

const checkRoomAvailability = async (room, checkIn, checkOut, requestedRooms = 1, excludeBookingId = null, session = null) => {
  const start = parseDateOnly(checkIn);
  const end = parseDateOnly(checkOut);
  const today = parseDateOnly(new Date());

  if (!start || !end) {
    return { available: false, reason: 'Please provide valid check-in and check-out dates.' };
  }
  if (start < today) {
    return { available: false, reason: 'Check-in date cannot be in the past.' };
  }
  if (end <= start) {
    return { available: false, reason: 'Check-out date must be after check-in date.' };
  }
  if (room.status !== 'available') {
    return { available: false, reason: `This room is currently ${room.status}.` };
  }

  const totalUnits = Math.max(1, Number(room.totalUnits) || 1);
  const bookedUnits = await countBookedUnits(room._id, start, end, excludeBookingId, session);
  const availableUnits = Math.max(0, totalUnits - bookedUnits);
  const needed = Math.max(1, Number(requestedRooms) || 1);

  if (availableUnits < needed) {
    return {
      available: false,
      availableUnits,
      totalUnits,
      bookedUnits,
      reason:
        availableUnits === 0
          ? 'This room is fully booked for the selected dates. Please choose different dates or another room.'
          : `Only ${availableUnits} room(s) available for the selected dates, but ${needed} requested.`,
    };
  }

  return {
    available: true,
    availableUnits,
    totalUnits,
    bookedUnits,
  };
};

/**
 * Acquires a short atomic lock on the Room document using findOneAndUpdate.
 * Ensures simultaneous booking requests for the same room cannot double-book,
 * even when running on standalone MongoDB without a replica set.
 */
const withRoomLock = async (roomId, fn) => {
  const lockOwner = crypto.randomUUID();
  const maxRetries = 12;
  const lockTtlMs = 10000;
  let acquired = false;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const now = new Date();
    const expiredBefore = new Date(now.getTime() - lockTtlMs);
    const locked = await Room.findOneAndUpdate(
      {
        _id: roomId,
        $or: [
          { reservationLock: null },
          { reservationLock: { $lt: expiredBefore } },
        ],
      },
      {
        $set: {
          reservationLock: now,
          reservationLockOwner: lockOwner,
        },
      },
      { new: true }
    );

    if (locked) {
      acquired = true;
      break;
    }
    await new Promise((r) => setTimeout(r, 80 + Math.floor(Math.random() * 80)));
  }

  if (!acquired) {
    const err = new Error('Another guest is currently reserving this room. Please try again in a moment.');
    err.statusCode = 409;
    throw err;
  }

  try {
    return await fn();
  } finally {
    await Room.updateOne(
      { _id: roomId, reservationLockOwner: lockOwner },
      { $set: { reservationLock: null, reservationLockOwner: null } }
    );
  }
};

module.exports = {
  countBookedUnits,
  checkRoomAvailability,
  withRoomLock,
};
