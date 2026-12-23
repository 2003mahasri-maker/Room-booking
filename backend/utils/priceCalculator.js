const Settings = require('../models/Settings');
const Service = require('../models/Service');
const Package = require('../models/Package');

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const parseDateOnly = (dateStr) => {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
};

const calculateNights = (checkIn, checkOut) => {
  const start = parseDateOnly(checkIn);
  const end = parseDateOnly(checkOut);
  if (!start || !end) return 0;
  const diff = Math.round((end.getTime() - start.getTime()) / MS_PER_DAY);
  return diff;
};

const getOrCreateSettings = async () => {
  let settings = await Settings.findOne();
  if (!settings) {
    settings = await Settings.create({});
  }
  return settings;
};

/**
 * Authoritative backend price calculator.
 * All rates, meal charges, service prices, tax rules, and promo discounts come from MongoDB.
 */
const calculateBookingPrice = async ({
  room,
  checkIn,
  checkOut,
  adults = 1,
  children = 0,
  numberOfRooms = 1,
  extraBed = false,
  extraBedCount = 0,
  meals = {},
  earlyCheckIn = false,
  lateCheckOut = false,
  airportPickup = false,
  selectedServiceIds = [],
  packageId = null,
  promoCode = '',
}) => {
  const settings = await getOrCreateSettings();
  const nights = calculateNights(checkIn, checkOut);
  if (nights <= 0) {
    const err = new Error('Check-out date must be after check-in date.');
    err.statusCode = 400;
    throw err;
  }

  const roomsCount = Math.max(1, Number(numberOfRooms) || 1);
  const adultCount = Math.max(1, Number(adults) || 1);
  const childCount = Math.max(0, Number(children) || 0);
  const totalGuests = adultCount + childCount;
  // Children count as 0.5 for meal pricing (rounded up smoothly)
  const effectiveMealGuests = adultCount + childCount * 0.5;

  // Room Total = Room Price * Number of Nights * Number of Rooms
  const roomPrice = Number(room.pricePerNight);
  const roomTotal = Math.round(roomPrice * nights * roomsCount);

  // Extra bed charges
  const bedsNeeded = extraBed ? Math.max(1, Number(extraBedCount) || 1) : 0;
  const extraBedTotal = Math.round(bedsNeeded * Number(room.extraBedPrice || 0) * nights);

  // Meal charges from database settings
  const mealPricing = settings.mealPricing || {
    breakfastPerPersonPerNight: 450,
    lunchPerPersonPerNight: 750,
    dinnerPerPersonPerNight: 900,
  };

  const breakfastTotal = meals.breakfast
    ? Math.round(Number(mealPricing.breakfastPerPersonPerNight) * effectiveMealGuests * nights)
    : 0;
  const lunchTotal = meals.lunch
    ? Math.round(Number(mealPricing.lunchPerPersonPerNight) * effectiveMealGuests * nights)
    : 0;
  const dinnerTotal = meals.dinner
    ? Math.round(Number(mealPricing.dinnerPerPersonPerNight) * effectiveMealGuests * nights)
    : 0;
  const mealTotal = breakfastTotal + lunchTotal + dinnerTotal;

  // Additional Services from MongoDB
  const activeServices = await Service.find({ status: 'active', availability: true });
  const serviceMapById = new Map(activeServices.map((s) => [String(s._id), s]));
  const serviceMapByCode = new Map(
    activeServices.filter((s) => s.code).map((s) => [s.code, s])
  );

  const chosenIds = new Set((selectedServiceIds || []).map((id) => String(id)));

  // Map dedicated toggle checkboxes to service codes so pricing comes strictly from DB
  const toggleCodes = [
    earlyCheckIn ? 'early_check_in' : null,
    lateCheckOut ? 'late_check_out' : null,
    airportPickup ? 'airport_pickup' : null,
  ].filter(Boolean);

  for (const code of toggleCodes) {
    const svc = serviceMapByCode.get(code);
    if (svc) chosenIds.add(String(svc._id));
  }

  const additionalServices = [];
  let serviceTotal = 0;

  for (const id of chosenIds) {
    const svc = serviceMapById.get(id);
    if (!svc) continue;
    // Skip duplicate meal/extra_bed codes if already itemized above
    if (['breakfast', 'lunch', 'dinner', 'extra_bed'].includes(svc.code)) continue;

    let total = Number(svc.price);
    let quantity = 1;
    if (svc.pricingType === 'per_night') {
      quantity = nights;
      total = Number(svc.price) * nights;
    } else if (svc.pricingType === 'per_person') {
      quantity = totalGuests;
      total = Number(svc.price) * totalGuests;
    } else if (svc.pricingType === 'per_person_per_night') {
      quantity = totalGuests * nights;
      total = Number(svc.price) * totalGuests * nights;
    }
    total = Math.round(total);
    serviceTotal += total;
    additionalServices.push({
      service: svc._id,
      name: svc.name,
      price: Number(svc.price),
      pricingType: svc.pricingType,
      quantity,
      total,
    });
  }

  const subtotal = roomTotal + extraBedTotal + mealTotal + serviceTotal;

  // Discounts: package discount or active promo code (best applicable)
  let discount = 0;
  let appliedPackage = null;
  let appliedPromo = '';

  if (packageId) {
    const pkg = await Package.findOne({ _id: packageId, status: 'active' });
    if (pkg) {
      appliedPackage = { _id: pkg._id, name: pkg.name, discount: pkg.discount };
      if (pkg.discount > 0) {
        discount = Math.round((roomTotal * Number(pkg.discount)) / 100);
      }
    }
  }

  const taxCfg = settings.taxConfiguration || {};
  const normalizedPromo = String(promoCode || '').trim().toUpperCase();
  if (
    normalizedPromo &&
    taxCfg.activePromoCode &&
    normalizedPromo === String(taxCfg.activePromoCode).trim().toUpperCase() &&
    Number(taxCfg.activePromoDiscountPercent) > 0
  ) {
    const promoDiscount = Math.round(
      (subtotal * Number(taxCfg.activePromoDiscountPercent)) / 100
    );
    if (promoDiscount > discount) {
      discount = promoDiscount;
      appliedPromo = normalizedPromo;
    }
  }

  const taxableAmount = Math.max(0, subtotal - discount);

  // Applicable Indian GST-style slab from database Settings
  const threshold = Number(taxCfg.highTariffThreshold || 7500);
  const taxRate =
    roomPrice >= threshold
      ? Number(taxCfg.highTariffGstRate ?? 18)
      : Number(taxCfg.gstRate ?? 12);
  const serviceChargeRate = Number(taxCfg.serviceChargeRate || 0);

  const gstAmount = Math.round((taxableAmount * taxRate) / 100);
  const serviceCharge = Math.round((taxableAmount * serviceChargeRate) / 100);
  const tax = gstAmount + serviceCharge;
  const totalPrice = taxableAmount + tax;

  return {
    numberOfNights: nights,
    numberOfRooms: roomsCount,
    adults: adultCount,
    children: childCount,
    roomPricePerNight: roomPrice,
    extraBedCount: bedsNeeded,
    extraBedUnitPrice: Number(room.extraBedPrice || 0),
    roomTotal,
    extraBedTotal,
    breakfastTotal,
    lunchTotal,
    dinnerTotal,
    mealTotal,
    serviceTotal,
    additionalServices,
    subtotal,
    discount,
    appliedPromo,
    appliedPackage,
    taxRate,
    serviceChargeRate,
    tax,
    totalPrice,
    currencySymbol: taxCfg.currencySymbol || '₹',
  };
};

module.exports = {
  parseDateOnly,
  calculateNights,
  getOrCreateSettings,
  calculateBookingPrice,
};
