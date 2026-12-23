const mongoose = require('mongoose');

const facilityItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, default: '' },
    icon: { type: String, default: 'Sparkles' },
    image: { type: String, default: '' },
    enabled: { type: Boolean, default: true },
  },
  { _id: false }
);

const settingsSchema = new mongoose.Schema(
  {
    hotelName: { type: String, default: 'MAHALAKSHMI' },
    tagline: {
      type: String,
      default: 'Experience Luxury. Enjoy Comfort. Create Memories.',
    },
    logo: { type: String, default: '' },
    contact: { type: String, default: '+91 98765 43210' },
    secondaryPhone: { type: String, default: '+91 44 2815 9000' },
    whatsapp: { type: String, default: '919876543210' },
    email: { type: String, default: 'reservations@mahalakshmihotel.com' },
    businessHours: { type: String, default: '24/7 Front Desk & Concierge' },
    socialLinks: {
      instagram: { type: String, default: 'https://instagram.com' },
      facebook: { type: String, default: 'https://facebook.com' },
      youtube: { type: String, default: 'https://youtube.com' },
    },
    address: {
      type: String,
      default: 'No. 18, Royal Heritage Avenue, Anna Salai, Chennai, Tamil Nadu 600002, India',
    },
    googleMapsUrl: {
      type: String,
      default: 'https://maps.google.com/?q=Anna+Salai+Chennai',
    },
    googleMapsEmbed: {
      type: String,
      default:
        'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3886.666910324041!2d80.2606786!3d13.0568989!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a52663e0e3a0f7b%3A0x8c2e3a1f7b7a0e0!2sAnna%20Salai%2C%20Chennai!5e0!3m2!1sen!2sin!4v1700000000000',
    },
    googleReviewUrl: {
      type: String,
      default: 'https://www.google.com/search?q=MAHALAKSHMI+Luxury+Hotel+Reviews',
    },
    taxConfiguration: {
      gstRate: { type: Number, default: 12, min: 0, max: 50 },
      highTariffGstRate: { type: Number, default: 18, min: 0, max: 50 },
      highTariffThreshold: { type: Number, default: 7500, min: 0 },
      serviceChargeRate: { type: Number, default: 0, min: 0, max: 30 },
      activePromoCode: { type: String, default: 'ROYAL10' },
      activePromoDiscountPercent: { type: Number, default: 10, min: 0, max: 50 },
      currency: { type: String, default: 'INR' },
      currencySymbol: { type: String, default: '₹' },
    },
    mealPricing: {
      breakfastPerPersonPerNight: { type: Number, default: 450, min: 0 },
      lunchPerPersonPerNight: { type: Number, default: 750, min: 0 },
      dinnerPerPersonPerNight: { type: Number, default: 900, min: 0 },
    },
    defaultCheckInTime: { type: String, default: '14:00' },
    defaultCheckOutTime: { type: String, default: '11:00' },
    facilities: [facilityItemSchema],
    policies: {
      privacy: {
        type: String,
        default:
          'MAHALAKSHMI respects your privacy. Personal details collected during booking are used solely to manage your reservation, personalize your stay, and comply with applicable hospitality regulations.',
      },
      terms: {
        type: String,
        default:
          'Valid government-issued photo identification is required at check-in. Check-in begins at 2:00 PM and check-out is by 11:00 AM. Early check-in and late check-out are subject to availability and applicable charges.',
      },
      cancellation: {
        type: String,
        default:
          'Free cancellation up to 48 hours prior to check-in. Cancellations made within 48 hours of arrival may incur a one-night retention fee. Approved refunds are processed within 5–7 business days.',
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Settings', settingsSchema);
