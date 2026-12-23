const mongoose = require('mongoose');

const ROOM_CATEGORIES = [
  'AC Standard Room',
  'Non-AC Standard Room',
  'AC Deluxe Room',
  'Non-AC Deluxe Room',
  'Premium AC Room',
  'Executive Room',
  'Luxury Suite',
  'Family Room',
  'Couple Room',
];

const roomSchema = new mongoose.Schema(
  {
    roomNumber: {
      type: String,
      required: [true, 'Room number is required'],
      unique: true,
      trim: true,
    },
    roomName: {
      type: String,
      required: [true, 'Room name is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Room category is required'],
      enum: ROOM_CATEGORIES,
    },
    airConditioning: {
      type: String,
      required: true,
      enum: ['AC', 'Non-AC'],
      default: 'AC',
    },
    bedType: {
      type: String,
      required: true,
      enum: ['Single', 'Double', 'Queen', 'King'],
      default: 'King',
    },
    numberOfBeds: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
    maxAdults: {
      type: Number,
      required: true,
      min: 1,
      default: 2,
    },
    maxChildren: {
      type: Number,
      required: true,
      min: 0,
      default: 1,
    },
    roomSize: {
      type: String,
      required: true,
      default: '380 sq ft',
    },
    description: {
      type: String,
      required: [true, 'Room description is required'],
    },
    images: {
      type: [String],
      default: [],
    },
    facilities: {
      type: [String],
      default: [],
    },
    pricePerNight: {
      type: Number,
      required: [true, 'Price per night is required'],
      min: 0,
    },
    extraBedPrice: {
      type: Number,
      default: 1000,
      min: 0,
    },
    breakfastAvailable: {
      type: Boolean,
      default: true,
    },
    totalUnits: {
      type: Number,
      default: 1,
      min: 1,
      max: 50,
    },
    status: {
      type: String,
      enum: ['available', 'maintenance', 'unavailable'],
      default: 'available',
    },
    isPopular: {
      type: Boolean,
      default: false,
    },
    isRecommended: {
      type: Boolean,
      default: false,
    },
    // Used as an atomic concurrency lock for standalone MongoDB deployments
    reservationLock: {
      type: Date,
      default: null,
    },
    reservationLockOwner: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

roomSchema.index({ category: 1, airConditioning: 1, pricePerNight: 1 });

module.exports = mongoose.model('Room', roomSchema);
module.exports.ROOM_CATEGORIES = ROOM_CATEGORIES;
