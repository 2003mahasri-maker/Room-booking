require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Room = require('./models/Room');
const Service = require('./models/Service');
const Package = require('./models/Package');
const Gallery = require('./models/Gallery');
const Settings = require('./models/Settings');

const defaultFacilities = [
  {
    name: 'Air Conditioning',
    description: 'Whisper-quiet climate control in all AC rooms and grand public lounges.',
    icon: 'Wind',
    image: '/images/rooms/deluxe-room.jpg',
    enabled: true,
  },
  {
    name: 'Free Wi-Fi',
    description: 'High-speed complimentary fiber internet throughout rooms, lobby, and poolside.',
    icon: 'Wifi',
    image: '/images/rooms/executive-room.jpg',
    enabled: true,
  },
  {
    name: 'Television',
    description: '55-inch 4K Smart LED TVs with international and entertainment channels.',
    icon: 'Tv',
    image: '/images/rooms/luxury-suite.jpg',
    enabled: true,
  },
  {
    name: 'Attached Bathroom',
    description: 'Italian marble ensuite bathrooms with rain showers and luxury toiletries.',
    icon: 'Bath',
    image: '/images/rooms/couple-room.jpg',
    enabled: true,
  },
  {
    name: 'Hot Water',
    description: '24/7 uninterrupted hot and cold water supply across all suites and rooms.',
    icon: 'Droplets',
    image: '/images/services/spa.jpg',
    enabled: true,
  },
  {
    name: '24/7 Room Service',
    description: 'Round-the-clock gourmet in-room dining and attentive concierge service.',
    icon: 'BellRing',
    image: '/images/gallery/restaurant.jpg',
    enabled: true,
  },
  {
    name: 'Restaurant',
    description: 'Signature fine-dining restaurant serving royal Indian and global cuisines.',
    icon: 'Utensils',
    image: '/images/gallery/restaurant.jpg',
    enabled: true,
  },
  {
    name: 'Swimming Pool',
    description: 'Temperature-controlled infinity pool with golden twilight illumination.',
    icon: 'Waves',
    image: '/images/hotel/hero-pool.jpg',
    enabled: true,
  },
  {
    name: 'Spa',
    description: 'Ayurvedic therapies, aromatic steam rituals, and serene soaking sanctuary.',
    icon: 'Sparkles',
    image: '/images/services/spa.jpg',
    enabled: true,
  },
  {
    name: 'Free Parking',
    description: 'Complimentary valet service and secure underground guest parking.',
    icon: 'Car',
    image: '/images/hotel/hotel-exterior.jpg',
    enabled: true,
  },
  {
    name: 'Airport Pickup',
    description: 'Private luxury chauffeur transfers to and from the airport upon request.',
    icon: 'Plane',
    image: '/images/hotel/hotel-exterior.jpg',
    enabled: true,
  },
  {
    name: 'Laundry',
    description: 'Express same-day pressing, dry cleaning, and delicate garment care.',
    icon: 'Shirt',
    image: '/images/rooms/standard-room.jpg',
    enabled: true,
  },
  {
    name: 'Conference Hall',
    description: 'Grand pillarless ballroom and executive boardrooms with AV technology.',
    icon: 'Building2',
    image: '/images/gallery/events-hall.jpg',
    enabled: true,
  },
  {
    name: 'Family Accommodation',
    description: 'Spacious connecting suites and child-friendly amenities for memorable stays.',
    icon: 'Users',
    image: '/images/rooms/family-room.jpg',
    enabled: true,
  },
  {
    name: 'Security',
    description: '24/7 CCTV surveillance, keycard access floors, and trained security staff.',
    icon: 'ShieldCheck',
    image: '/images/hotel/hero-lobby.jpg',
    enabled: true,
  },
];

const roomsData = [
  {
    roomNumber: '101',
    roomName: 'Ivory Classic AC Standard',
    category: 'AC Standard Room',
    airConditioning: 'AC',
    bedType: 'Queen',
    numberOfBeds: 1,
    maxAdults: 2,
    maxChildren: 1,
    roomSize: '290 sq ft',
    description:
      'Refined sanctuary crafted with warm walnut paneling, crisp ivory Egyptian cotton linens, whisper-quiet air conditioning, and an attached marble rain-shower bathroom.',
    images: ['/images/rooms/standard-room.jpg', '/images/hotel/hero-lobby.jpg'],
    facilities: ['Air Conditioning', 'Free Wi-Fi', 'Television', 'Attached Bathroom', 'Hot Water', '24/7 Room Service'],
    pricePerNight: 3200,
    extraBedPrice: 900,
    breakfastAvailable: true,
    totalUnits: 5,
    status: 'available',
    isPopular: true,
    isRecommended: false,
  },
  {
    roomNumber: '102',
    roomName: 'Breeze Heritage Non-AC Standard',
    category: 'Non-AC Standard Room',
    airConditioning: 'Non-AC',
    bedType: 'Double',
    numberOfBeds: 1,
    maxAdults: 2,
    maxChildren: 1,
    roomSize: '275 sq ft',
    description:
      'Naturally ventilated heritage room featuring high ceilings, silent designer ceiling fans, garden courtyard views, warm brass lamps, and spotless comfort at exceptional value.',
    images: ['/images/rooms/standard-room.jpg', '/images/hotel/hotel-exterior.jpg'],
    facilities: ['Free Wi-Fi', 'Television', 'Attached Bathroom', 'Hot Water', '24/7 Room Service', 'Free Parking'],
    pricePerNight: 2100,
    extraBedPrice: 700,
    breakfastAvailable: true,
    totalUnits: 4,
    status: 'available',
    isPopular: false,
    isRecommended: false,
  },
  {
    roomNumber: '201',
    roomName: 'Champagne Crest AC Deluxe',
    category: 'AC Deluxe Room',
    airConditioning: 'AC',
    bedType: 'King',
    numberOfBeds: 1,
    maxAdults: 2,
    maxChildren: 2,
    roomSize: '390 sq ft',
    description:
      'Generously proportioned deluxe room adorned with champagne-gold lighting, plush velvet seating, marble writing desk, king-size orthopedic mattress, and serene city vistas.',
    images: ['/images/rooms/deluxe-room.jpg', '/images/hotel/hero-suite.jpg'],
    facilities: [
      'Air Conditioning',
      'Free Wi-Fi',
      'Television',
      'Attached Bathroom',
      'Hot Water',
      '24/7 Room Service',
      'Swimming Pool',
      'Free Parking',
    ],
    pricePerNight: 4800,
    extraBedPrice: 1200,
    breakfastAvailable: true,
    totalUnits: 5,
    status: 'available',
    isPopular: true,
    isRecommended: true,
  },
  {
    roomNumber: '202',
    roomName: 'Courtyard Classic Non-AC Deluxe',
    category: 'Non-AC Deluxe Room',
    airConditioning: 'Non-AC',
    bedType: 'Queen',
    numberOfBeds: 1,
    maxAdults: 2,
    maxChildren: 1,
    roomSize: '360 sq ft',
    description:
      'Airy deluxe accommodation opening to shaded balconies and calm garden breezes, designed for guests who love spacious royal interiors without air conditioning.',
    images: ['/images/rooms/deluxe-room.jpg', '/images/hotel/hotel-exterior.jpg'],
    facilities: ['Free Wi-Fi', 'Television', 'Attached Bathroom', 'Hot Water', '24/7 Room Service', 'Laundry', 'Free Parking'],
    pricePerNight: 3400,
    extraBedPrice: 1000,
    breakfastAvailable: true,
    totalUnits: 3,
    status: 'available',
    isPopular: false,
    isRecommended: false,
  },
  {
    roomNumber: '301',
    roomName: 'Royal Gold Premium AC',
    category: 'Premium AC Room',
    airConditioning: 'AC',
    bedType: 'King',
    numberOfBeds: 1,
    maxAdults: 3,
    maxChildren: 1,
    roomSize: '460 sq ft',
    description:
      'Elevated high-floor sanctuary boasting bespoke gold-inlay woodwork, Italian marble bath, smart ambient dimming, complimentary espresso bar, and poolside lounge access.',
    images: ['/images/rooms/executive-room.jpg', '/images/rooms/deluxe-room.jpg'],
    facilities: [
      'Air Conditioning',
      'Free Wi-Fi',
      'Television',
      'Attached Bathroom',
      'Hot Water',
      '24/7 Room Service',
      'Restaurant',
      'Swimming Pool',
      'Spa',
    ],
    pricePerNight: 6200,
    extraBedPrice: 1500,
    breakfastAvailable: true,
    totalUnits: 4,
    status: 'available',
    isPopular: true,
    isRecommended: true,
  },
  {
    roomNumber: '305',
    roomName: 'Ambassador Executive AC',
    category: 'Executive Room',
    airConditioning: 'AC',
    bedType: 'King',
    numberOfBeds: 1,
    maxAdults: 2,
    maxChildren: 1,
    roomSize: '500 sq ft',
    description:
      'Tailored for discerning business travelers with an expansive executive workstation, ergonomic leather seating, panoramic city windows, priority laundry, and club lounge privileges.',
    images: ['/images/rooms/executive-room.jpg', '/images/hotel/hero-lobby.jpg'],
    facilities: [
      'Air Conditioning',
      'Free Wi-Fi',
      'Television',
      'Attached Bathroom',
      'Hot Water',
      '24/7 Room Service',
      'Conference Hall',
      'Airport Pickup',
      'Laundry',
    ],
    pricePerNight: 7200,
    extraBedPrice: 1500,
    breakfastAvailable: true,
    totalUnits: 3,
    status: 'available',
    isPopular: true,
    isRecommended: true,
  },
  {
    roomNumber: '401',
    roomName: 'Maharaja Signature Luxury Suite',
    category: 'Luxury Suite',
    airConditioning: 'AC',
    bedType: 'King',
    numberOfBeds: 1,
    maxAdults: 3,
    maxChildren: 2,
    roomSize: '840 sq ft',
    description:
      'Our crown jewel suite featuring a grand chandelier-lit living salon, private dining alcove, master king bedroom, deep soaking marble tub, butler call button, and twilight skyline views.',
    images: ['/images/rooms/luxury-suite.jpg', '/images/hotel/hero-suite.jpg', '/images/hotel/hero-pool.jpg'],
    facilities: [
      'Air Conditioning',
      'Free Wi-Fi',
      'Television',
      'Attached Bathroom',
      'Hot Water',
      '24/7 Room Service',
      'Restaurant',
      'Swimming Pool',
      'Spa',
      'Airport Pickup',
      'Security',
    ],
    pricePerNight: 12500,
    extraBedPrice: 2000,
    breakfastAvailable: true,
    totalUnits: 2,
    status: 'available',
    isPopular: true,
    isRecommended: true,
  },
  {
    roomNumber: '405',
    roomName: 'Grand Heritage Family Suite',
    category: 'Family Room',
    airConditioning: 'AC',
    bedType: 'Queen',
    numberOfBeds: 2,
    maxAdults: 4,
    maxChildren: 2,
    roomSize: '720 sq ft',
    description:
      'Thoughtfully designed for multi-generational comfort with two plush queen beds, a curved velvet family lounge, generous wardrobe space, child-safe amenities, and garden terrace views.',
    images: ['/images/rooms/family-room.jpg', '/images/hotel/hero-pool.jpg'],
    facilities: [
      'Air Conditioning',
      'Free Wi-Fi',
      'Television',
      'Attached Bathroom',
      'Hot Water',
      '24/7 Room Service',
      'Family Accommodation',
      'Swimming Pool',
      'Free Parking',
    ],
    pricePerNight: 8600,
    extraBedPrice: 1500,
    breakfastAvailable: true,
    totalUnits: 3,
    status: 'available',
    isPopular: true,
    isRecommended: true,
  },
  {
    roomNumber: '501',
    roomName: 'Eternity Romantic Couple Suite',
    category: 'Couple Room',
    airConditioning: 'AC',
    bedType: 'King',
    numberOfBeds: 1,
    maxAdults: 2,
    maxChildren: 0,
    roomSize: '580 sq ft',
    description:
      'An intimate candlelit escape featuring a draped canopy king bed, freestanding marble bathtub, mood champagne lighting, private balcony, and curated couple hospitality.',
    images: ['/images/rooms/couple-room.jpg', '/images/services/spa.jpg'],
    facilities: [
      'Air Conditioning',
      'Free Wi-Fi',
      'Television',
      'Attached Bathroom',
      'Hot Water',
      '24/7 Room Service',
      'Spa',
      'Restaurant',
      'Swimming Pool',
    ],
    pricePerNight: 9400,
    extraBedPrice: 1800,
    breakfastAvailable: true,
    totalUnits: 2,
    status: 'available',
    isPopular: true,
    isRecommended: true,
  },
  {
    roomNumber: '104',
    roomName: 'Classic Solo AC Standard',
    category: 'AC Standard Room',
    airConditioning: 'AC',
    bedType: 'Single',
    numberOfBeds: 1,
    maxAdults: 1,
    maxChildren: 0,
    roomSize: '230 sq ft',
    description:
      'Smart, quiet, and ultra-comfortable AC retreat designed for solo executives and short luxury stopovers.',
    images: ['/images/rooms/standard-room.jpg'],
    facilities: ['Air Conditioning', 'Free Wi-Fi', 'Television', 'Attached Bathroom', 'Hot Water'],
    pricePerNight: 2600,
    extraBedPrice: 800,
    breakfastAvailable: false,
    totalUnits: 3,
    status: 'available',
    isPopular: false,
    isRecommended: false,
  },
];

const servicesData = [
  {
    name: 'Early Check-in',
    code: 'early_check_in',
    description: 'Arrive ahead of standard hours from 9:00 AM with priority room readiness.',
    price: 1000,
    pricingType: 'per_stay',
    image: '/images/hotel/hero-lobby.jpg',
    icon: 'Clock',
    availability: true,
    status: 'active',
  },
  {
    name: 'Late Check-out',
    code: 'late_check_out',
    description: 'Relax unhurried until 4:00 PM on your departure day.',
    price: 1200,
    pricingType: 'per_stay',
    image: '/images/rooms/deluxe-room.jpg',
    icon: 'Sunset',
    availability: true,
    status: 'active',
  },
  {
    name: 'Extra Bed',
    code: 'extra_bed',
    description: 'Full rollaway luxury bed with plush mattress and Egyptian cotton linens.',
    price: 1200,
    pricingType: 'per_night',
    image: '/images/rooms/standard-room.jpg',
    icon: 'BedDouble',
    availability: true,
    status: 'active',
  },
  {
    name: 'Breakfast',
    code: 'breakfast',
    description: 'Royal buffet breakfast featuring South Indian, North Indian, and continental delicacies.',
    price: 450,
    pricingType: 'per_person_per_night',
    image: '/images/gallery/restaurant.jpg',
    icon: 'Coffee',
    availability: true,
    status: 'active',
  },
  {
    name: 'Lunch',
    code: 'lunch',
    description: 'Curated three-course chef tasting lunch at our signature dining salon.',
    price: 750,
    pricingType: 'per_person_per_night',
    image: '/images/gallery/restaurant.jpg',
    icon: 'Utensils',
    availability: true,
    status: 'active',
  },
  {
    name: 'Dinner',
    code: 'dinner',
    description: 'Candlelit gourmet dinner buffet with live royal tandoor and artisanal desserts.',
    price: 900,
    pricingType: 'per_person_per_night',
    image: '/images/gallery/restaurant.jpg',
    icon: 'Wine',
    availability: true,
    status: 'active',
  },
  {
    name: 'Airport Pickup',
    code: 'airport_pickup',
    description: 'Private luxury sedan chauffeur pickup from the airport with welcome refreshments.',
    price: 1800,
    pricingType: 'per_stay',
    image: '/images/hotel/hotel-exterior.jpg',
    icon: 'Plane',
    availability: true,
    status: 'active',
  },
  {
    name: 'Laundry',
    code: 'laundry',
    description: 'Same-day express laundry, steam pressing, and garment care package.',
    price: 600,
    pricingType: 'per_stay',
    image: '/images/rooms/standard-room.jpg',
    icon: 'Shirt',
    availability: true,
    status: 'active',
  },
  {
    name: 'Room Service',
    code: 'room_service',
    description: 'Dedicated butler and priority 24/7 private in-room dining setup.',
    price: 800,
    pricingType: 'per_stay',
    image: '/images/hotel/hero-suite.jpg',
    icon: 'BellRing',
    availability: true,
    status: 'active',
  },
  {
    name: 'Couple Packages',
    code: 'couple_pkg',
    description: 'Romantic floral bed turndown, candlelight table setup, and artisan chocolate platter.',
    price: 2500,
    pricingType: 'per_stay',
    image: '/images/rooms/couple-room.jpg',
    icon: 'Heart',
    availability: true,
    status: 'active',
  },
  {
    name: 'Family Packages',
    code: 'family_pkg',
    description: 'Poolside welcome mocktails, kids activity hamper, and late movie lounge pass.',
    price: 2200,
    pricingType: 'per_stay',
    image: '/images/rooms/family-room.jpg',
    icon: 'Users',
    availability: true,
    status: 'active',
  },
  {
    name: 'Corporate Booking',
    code: 'corporate_pkg',
    description: 'High-speed meeting pod access, printing concierge, and executive coffee breaks.',
    price: 3000,
    pricingType: 'per_stay',
    image: '/images/gallery/events-hall.jpg',
    icon: 'Briefcase',
    availability: true,
    status: 'active',
  },
];

const packagesData = [
  {
    name: 'Couple Stay Package',
    category: 'Couple',
    description:
      'Indulge in a tranquil escape with romantic suite décor, complimentary breakfast in bed, couples spa voucher, and late check-out.',
    facilities: ['Breakfast Included', 'Floral Turndown', '20% Spa Credit', 'Late Check-out'],
    duration: '2 Nights / 3 Days',
    price: 16800,
    discount: 15,
    validity: { start: new Date('2026-01-01'), end: new Date('2027-12-31') },
    image: '/images/rooms/couple-room.jpg',
    recommendedRoomCategory: 'Couple Room',
    status: 'active',
  },
  {
    name: 'Family Stay Package',
    category: 'Family',
    description:
      'Create timeless memories together in our spacious family suite with complimentary kids stay, pool lounge access, and family dinner.',
    facilities: ['Breakfast & Dinner', 'Poolside Mocktails', 'Extra Bed Discount', 'Free Parking'],
    duration: '2 Nights / 3 Days',
    price: 15900,
    discount: 12,
    validity: { start: new Date('2026-01-01'), end: new Date('2027-12-31') },
    image: '/images/rooms/family-room.jpg',
    recommendedRoomCategory: 'Family Room',
    status: 'active',
  },
  {
    name: 'Weekend Package',
    category: 'Weekend',
    description:
      'Unwind from Friday to Sunday with luxury accommodation, twilight pool access, gourmet brunch, and express check-in.',
    facilities: ['Weekend Brunch', 'Early Check-in', 'Pool & Spa Access', 'Welcome Drink'],
    duration: '2 Nights / 3 Days',
    price: 9900,
    discount: 10,
    validity: { start: new Date('2026-01-01'), end: new Date('2027-12-31') },
    image: '/images/hotel/hero-pool.jpg',
    recommendedRoomCategory: 'AC Deluxe Room',
    status: 'active',
  },
  {
    name: 'Honeymoon Package',
    category: 'Honeymoon',
    description:
      'Celebrate new beginnings with a candlelit private dinner, aromatic rose bath ritual, champagne-style welcome, and airport chauffeur.',
    facilities: ['Airport Pickup', 'Candlelit Dinner', 'Couples Spa Ritual', 'Rose Petal Décor'],
    duration: '3 Nights / 4 Days',
    price: 28500,
    discount: 18,
    validity: { start: new Date('2026-01-01'), end: new Date('2027-12-31') },
    image: '/images/rooms/luxury-suite.jpg',
    recommendedRoomCategory: 'Luxury Suite',
    status: 'active',
  },
  {
    name: 'Corporate Package',
    category: 'Corporate',
    description:
      'Tailored executive hospitality with airport pickup, breakfast buffet, boardroom access, high-speed fiber Wi-Fi, and express laundry.',
    facilities: ['Airport Pickup', 'Conference Room Access', 'Express Laundry', 'Daily Breakfast'],
    duration: '1 Night / 2 Days',
    price: 7800,
    discount: 10,
    validity: { start: new Date('2026-01-01'), end: new Date('2027-12-31') },
    image: '/images/rooms/executive-room.jpg',
    recommendedRoomCategory: 'Executive Room',
    status: 'active',
  },
  {
    name: 'Long Stay Package',
    category: 'Long Stay',
    description:
      'Stay 5 nights or more and enjoy exclusive royal savings, complimentary laundry credits, daily breakfast, and dedicated concierge.',
    facilities: ['Up to 20% Off', 'Daily Breakfast', 'Laundry Credits', 'Priority Room Upgrade'],
    duration: '5+ Nights',
    price: 21500,
    discount: 20,
    validity: { start: new Date('2026-01-01'), end: new Date('2027-12-31') },
    image: '/images/rooms/deluxe-room.jpg',
    recommendedRoomCategory: 'Premium AC Room',
    status: 'active',
  },
  {
    name: 'Seasonal Offers',
    category: 'Seasonal',
    description:
      'Experience the festive splendor of MAHALAKSHMI with special seasonal room tariffs, evening high tea, and dining privileges.',
    facilities: ['Festive High Tea', '15% Dining Credit', 'Free Wi-Fi', 'Valet Parking'],
    duration: 'Limited Time',
    price: 5400,
    discount: 15,
    validity: { start: new Date('2026-01-01'), end: new Date('2027-12-31') },
    image: '/images/hotel/hotel-exterior.jpg',
    recommendedRoomCategory: 'AC Deluxe Room',
    status: 'active',
  },
];

const galleryData = [
  {
    title: 'Grand Royal Presidential Suite',
    description: 'Warm champagne lighting meets Italian marble elegance.',
    mediaType: 'image',
    mediaUrl: '/images/hotel/hero-suite.jpg',
    category: 'Room Gallery',
    featured: true,
  },
  {
    title: 'Opulent Lobby & Chandelier Atrium',
    description: 'An unforgettable five-star welcome bathed in amber gold.',
    mediaType: 'image',
    mediaUrl: '/images/hotel/hero-lobby.jpg',
    category: 'Hotel Interior',
    featured: true,
  },
  {
    title: 'Twilight Infinity Pool',
    description: 'Relax beside illuminated reflections and palatial stone lanterns.',
    mediaType: 'image',
    mediaUrl: '/images/hotel/hero-pool.jpg',
    category: 'Swimming Pool',
    featured: true,
  },
  {
    title: 'MAHALAKSHMI Heritage Facade',
    description: 'Illuminated royal architecture welcoming guests day and night.',
    mediaType: 'image',
    mediaUrl: '/images/hotel/hotel-exterior.jpg',
    category: 'Hotel Exterior',
    featured: true,
  },
  {
    title: 'Saffron & Gold Fine Dining Salon',
    description: 'Dark marble tables, velvet booths, and curated royal gastronomy.',
    mediaType: 'image',
    mediaUrl: '/images/gallery/restaurant.jpg',
    category: 'Restaurant',
    featured: true,
  },
  {
    title: 'Grand Royal Banquet & Events Hall',
    description: 'Crystal chandeliers and draped ivory seating for milestone celebrations.',
    mediaType: 'image',
    mediaUrl: '/images/gallery/events-hall.jpg',
    category: 'Events',
    featured: false,
  },
  {
    title: 'Deluxe King Sanctuary',
    description: 'Plush velvet seating and warm gold ambient accents.',
    mediaType: 'image',
    mediaUrl: '/images/rooms/deluxe-room.jpg',
    category: 'Room Gallery',
    featured: false,
  },
  {
    title: 'Family Heritage Suite',
    description: 'Expansive dual queen suite designed for togetherness.',
    mediaType: 'image',
    mediaUrl: '/images/rooms/family-room.jpg',
    category: 'Room Gallery',
    featured: false,
  },
  {
    title: 'Romantic Couple Canopy Suite',
    description: 'Intimate candlelit ambience for unforgettable moments.',
    mediaType: 'image',
    mediaUrl: '/images/rooms/couple-room.jpg',
    category: 'Room Gallery',
    featured: false,
  },
  {
    title: 'Sanctuary Spa & Thermal Pool',
    description: 'Restorative Ayurvedic treatments in serene dark-teak stillness.',
    mediaType: 'image',
    mediaUrl: '/images/services/spa.jpg',
    category: 'Hotel Interior',
    featured: true,
  },
];

const seed = async () => {
  await connectDB();
  console.log('Seeding MAHALAKSHMI database...');

  // Users (upsert so password stays hashed properly)
  const adminEmail = 'admin@mahalakshmihotel.com';
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      name: 'MAHALAKSHMI Admin',
      email: adminEmail,
      phone: '+91 98765 43210',
      password: 'Admin@123',
      role: 'admin',
    });
    console.log(`Created admin user: ${adminEmail} / Admin@123`);
  } else {
    console.log(`Admin user already exists: ${adminEmail}`);
  }

  const guestEmail = 'guest@mahalakshmihotel.com';
  let guest = await User.findOne({ email: guestEmail });
  if (!guest) {
    guest = await User.create({
      name: 'Aarav Sharma',
      email: guestEmail,
      phone: '+91 98765 11223',
      password: 'Guest@123',
      role: 'user',
    });
    console.log(`Created demo customer: ${guestEmail} / Guest@123`);
  } else {
    console.log(`Demo customer already exists: ${guestEmail}`);
  }

  // Rooms
  for (const room of roomsData) {
    await Room.findOneAndUpdate(
      { roomNumber: room.roomNumber },
      { $setOnInsert: room },
      { upsert: true, new: true }
    );
  }
  console.log(`Ensured ${roomsData.length} rooms across all 9 categories.`);

  // Services
  for (const svc of servicesData) {
    await Service.findOneAndUpdate(
      { name: svc.name },
      { $setOnInsert: svc },
      { upsert: true, new: true }
    );
  }
  console.log(`Ensured ${servicesData.length} configurable hotel services.`);

  // Packages
  for (const pkg of packagesData) {
    await Package.findOneAndUpdate(
      { name: pkg.name },
      { $setOnInsert: pkg },
      { upsert: true, new: true }
    );
  }
  console.log(`Ensured ${packagesData.length} luxury packages & offers.`);

  // Gallery
  for (const item of galleryData) {
    await Gallery.findOneAndUpdate(
      { title: item.title },
      { $setOnInsert: item },
      { upsert: true, new: true }
    );
  }
  console.log(`Ensured ${galleryData.length} gallery items.`);

  // Settings singleton
  const existingSettings = await Settings.findOne();
  if (!existingSettings) {
    await Settings.create({
      hotelName: 'MAHALAKSHMI',
      tagline: 'Experience Luxury. Enjoy Comfort. Create Memories.',
      facilities: defaultFacilities,
    });
    console.log('Created default MAHALAKSHMI settings & 15 facilities.');
  } else if (!existingSettings.facilities || existingSettings.facilities.length === 0) {
    existingSettings.facilities = defaultFacilities;
    await existingSettings.save();
    console.log('Populated 15 hotel facilities into existing settings.');
  }

  console.log('Seeding complete! (Note: No fake reviews were generated per policy.)');
  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
