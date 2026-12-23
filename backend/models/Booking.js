const mongoose = require('mongoose');

const bookedServiceSchema = new mongoose.Schema(
  {
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service' },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    pricingType: { type: String, default: 'per_stay' },
    quantity: { type: Number, default: 1, min: 1 },
    total: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    customerDetails: {
      name: { type: String, required: true, trim: true },
      email: { type: String, required: true, lowercase: true, trim: true },
      phone: { type: String, required: true, trim: true },
    },
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
    },
    roomSnapshot: {
      roomName: String,
      roomNumber: String,
      category: String,
      airConditioning: String,
      bedType: String,
      pricePerNight: Number,
      extraBedPrice: Number,
      image: String,
    },
    packageRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Package',
      default: null,
    },
    packageSnapshot: {
      name: String,
      discount: Number,
    },
    checkIn: {
      type: Date,
      required: true,
    },
    checkInTime: {
      type: String,
      default: '14:00',
    },
    checkOut: {
      type: Date,
      required: true,
    },
    checkOutTime: {
      type: String,
      default: '11:00',
    },
    adults: {
      type: Number,
      required: true,
      min: 1,
    },
    children: {
      type: Number,
      default: 0,
      min: 0,
    },
    numberOfRooms: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
    bedPreference: {
      type: String,
      enum: ['Single', 'Double', 'Queen', 'King', 'Any'],
      default: 'Any',
    },
    numberOfBeds: {
      type: Number,
      default: 1,
      min: 1,
    },
    extraBed: {
      type: Boolean,
      default: false,
    },
    extraBedCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    mealPreference: {
      type: String,
      enum: ['Room Only', 'Vegetarian', 'Non-Vegetarian', 'Vegan', 'Jain', 'No Preference'],
      default: 'No Preference',
    },
    meals: {
      breakfast: { type: Boolean, default: false },
      lunch: { type: Boolean, default: false },
      dinner: { type: Boolean, default: false },
    },
    earlyCheckIn: { type: Boolean, default: false },
    lateCheckOut: { type: Boolean, default: false },
    airportPickup: { type: Boolean, default: false },
    specialRequests: { type: String, default: '', maxlength: 1000 },
    additionalServices: [bookedServiceSchema],
    promoCode: { type: String, default: '' },
    numberOfNights: { type: Number, required: true, min: 1 },
    roomTotal: { type: Number, required: true, min: 0 },
    extraBedTotal: { type: Number, default: 0, min: 0 },
    breakfastTotal: { type: Number, default: 0, min: 0 },
    lunchTotal: { type: Number, default: 0, min: 0 },
    dinnerTotal: { type: Number, default: 0, min: 0 },
    mealTotal: { type: Number, default: 0, min: 0 },
    serviceTotal: { type: Number, default: 0, min: 0 },
    subtotal: { type: Number, default: 0, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    taxRate: { type: Number, default: 12, min: 0 },
    tax: { type: Number, default: 0, min: 0 },
    totalPrice: { type: Number, required: true, min: 0 },
    bookingStatus: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Cancelled', 'Completed'],
      default: 'Pending',
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Paid', 'Failed', 'Refunded'],
      default: 'Pending',
    },
    paymentMethod: {
      type: String,
      enum: ['Pay at Hotel', 'Razorpay', 'Card', 'UPI', 'NetBanking', 'Other'],
      default: 'Pay at Hotel',
    },
    razorpayOrderId: { type: String, default: '' },
    razorpayPaymentId: { type: String, default: '' },
    razorpaySignature: { type: String, default: '' },
    transactionId: { type: String, default: '' },
    cancellationReason: { type: String, default: '' },
  },
  { timestamps: true }
);

bookingSchema.index({ room: 1, checkIn: 1, checkOut: 1, bookingStatus: 1 });
bookingSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Booking', bookingSchema);
