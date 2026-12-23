const mongoose = require('mongoose');

const packageSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Package name is required'],
      trim: true,
    },
    category: {
      type: String,
      default: 'Special Offer',
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Package description is required'],
    },
    facilities: {
      type: [String],
      default: [],
    },
    duration: {
      type: String,
      default: '2 Nights / 3 Days',
    },
    price: {
      type: Number,
      required: [true, 'Package price is required'],
      min: 0,
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
      max: 90,
    },
    validity: {
      start: { type: Date, default: null },
      end: { type: Date, default: null },
    },
    image: {
      type: String,
      default: '',
    },
    recommendedRoomCategory: {
      type: String,
      default: 'Luxury Suite',
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Package', packageSchema);
