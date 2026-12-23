const mongoose = require('mongoose');

const gallerySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    mediaType: {
      type: String,
      enum: ['image', 'video'],
      default: 'image',
    },
    mediaUrl: {
      type: String,
      required: [true, 'Media URL is required'],
    },
    publicId: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      enum: [
        'Room Gallery',
        'Hotel Interior',
        'Hotel Exterior',
        'Restaurant',
        'Swimming Pool',
        'Events',
        'Promotional Videos',
      ],
      default: 'Hotel Interior',
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Gallery', gallerySchema);
