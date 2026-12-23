const crypto = require('crypto');
const Razorpay = require('razorpay');
const Room = require('../models/Room');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const generateBookingId = require('../utils/generateBookingId');
const { calculateBookingPrice, parseDateOnly } = require('../utils/priceCalculator');
const { checkRoomAvailability, withRoomLock } = require('../utils/availabilityChecker');
const { sendBookingConfirmationEmail } = require('../utils/emailService');

const getRazorpayClient = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    return null;
  }
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

exports.calculatePrice = async (req, res, next) => {
  try {
    const {
      roomId,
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
    } = req.body;

    if (!roomId) {
      return res.status(400).json({ success: false, message: 'Room selection is required.' });
    }
    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ success: false, message: 'Selected room not found.' });
    }

    const breakdown = await calculateBookingPrice({
      room,
      checkIn,
      checkOut,
      adults,
      children,
      numberOfRooms,
      extraBed,
      extraBedCount,
      meals,
      earlyCheckIn,
      lateCheckOut,
      airportPickup,
      selectedServiceIds,
      packageId,
      promoCode,
    });

    const availability = await checkRoomAvailability(room, checkIn, checkOut, numberOfRooms);

    res.json({
      success: true,
      breakdown,
      availability,
    });
  } catch (err) {
    next(err);
  }
};

exports.checkAvailability = async (req, res, next) => {
  try {
    const { roomId, checkIn, checkOut, numberOfRooms = 1 } = req.body;
    if (!roomId || !checkIn || !checkOut) {
      return res.status(400).json({
        success: false,
        message: 'roomId, checkIn, and checkOut are required.',
      });
    }
    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found.' });
    }
    const result = await checkRoomAvailability(room, checkIn, checkOut, numberOfRooms);
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
};

exports.createBooking = async (req, res, next) => {
  try {
    const {
      roomId,
      customerDetails,
      checkIn,
      checkInTime = '14:00',
      checkOut,
      checkOutTime = '11:00',
      adults = 1,
      children = 0,
      numberOfRooms = 1,
      bedPreference = 'Any',
      numberOfBeds = 1,
      extraBed = false,
      extraBedCount = 0,
      mealPreference = 'No Preference',
      meals = {},
      earlyCheckIn = false,
      lateCheckOut = false,
      airportPickup = false,
      specialRequests = '',
      selectedServiceIds = [],
      packageId = null,
      promoCode = '',
      paymentMethod = 'Pay at Hotel',
    } = req.body;

    // Validate customer details
    if (
      !customerDetails ||
      !String(customerDetails.name || '').trim() ||
      !String(customerDetails.email || '').trim() ||
      !String(customerDetails.phone || '').trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Full name, email address, and phone number are required.',
      });
    }

    const emailRx = /^\S+@\S+\.\S+$/;
    if (!emailRx.test(customerDetails.email.trim())) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
    }

    if (!roomId || !checkIn || !checkOut) {
      return res.status(400).json({
        success: false,
        message: 'Room selection, check-in date, and check-out date are required.',
      });
    }

    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ success: false, message: 'Selected room does not exist.' });
    }

    const roomsCount = Math.max(1, Number(numberOfRooms) || 1);
    const adultCount = Math.max(1, Number(adults) || 1);
    const childCount = Math.max(0, Number(children) || 0);

    // Capacity validation
    const maxAdultsTotal = room.maxAdults * roomsCount;
    const maxChildrenTotal = room.maxChildren * roomsCount + (extraBed ? Math.max(1, Number(extraBedCount) || 1) : 0);
    if (adultCount > maxAdultsTotal + (extraBed ? Math.max(1, Number(extraBedCount) || 1) : 0)) {
      return res.status(400).json({
        success: false,
        message: `Selected room supports up to ${maxAdultsTotal} adult(s) for ${roomsCount} room(s). Add an extra bed or more rooms.`,
      });
    }
    if (childCount > maxChildrenTotal) {
      return res.status(400).json({
        success: false,
        message: `Selected room supports up to ${room.maxChildren * roomsCount} child(ren) for ${roomsCount} room(s). Add more rooms or an extra bed.`,
      });
    }

    // Atomic reservation lock to safely prevent simultaneous double bookings
    const createdBooking = await withRoomLock(room._id, async () => {
      const availability = await checkRoomAvailability(room, checkIn, checkOut, roomsCount);
      if (!availability.available) {
        const err = new Error(availability.reason || 'Room is not available for the selected dates.');
        err.statusCode = 409;
        throw err;
      }

      // Authoritative backend price calculation
      const priceData = await calculateBookingPrice({
        room,
        checkIn,
        checkOut,
        adults: adultCount,
        children: childCount,
        numberOfRooms: roomsCount,
        extraBed,
        extraBedCount,
        meals,
        earlyCheckIn,
        lateCheckOut,
        airportPickup,
        selectedServiceIds,
        packageId,
        promoCode,
      });

      // Ensure unique bookingId
      let bookingId = generateBookingId();
      while (await Booking.exists({ bookingId })) {
        bookingId = generateBookingId();
      }

      const booking = await Booking.create({
        bookingId,
        user: req.user ? req.user._id : null,
        customerDetails: {
          name: customerDetails.name.trim(),
          email: customerDetails.email.trim().toLowerCase(),
          phone: customerDetails.phone.trim(),
        },
        room: room._id,
        roomSnapshot: {
          roomName: room.roomName,
          roomNumber: room.roomNumber,
          category: room.category,
          airConditioning: room.airConditioning,
          bedType: room.bedType,
          pricePerNight: room.pricePerNight,
          extraBedPrice: room.extraBedPrice,
          image: room.images?.[0] || '',
        },
        packageRef: priceData.appliedPackage ? priceData.appliedPackage._id : null,
        packageSnapshot: priceData.appliedPackage
          ? {
              name: priceData.appliedPackage.name,
              discount: priceData.appliedPackage.discount,
            }
          : undefined,
        checkIn: parseDateOnly(checkIn),
        checkInTime,
        checkOut: parseDateOnly(checkOut),
        checkOutTime,
        adults: adultCount,
        children: childCount,
        numberOfRooms: roomsCount,
        bedPreference,
        numberOfBeds: Math.max(1, Number(numberOfBeds) || room.numberOfBeds || 1),
        extraBed: Boolean(extraBed),
        extraBedCount: priceData.extraBedCount,
        mealPreference,
        meals: {
          breakfast: Boolean(meals.breakfast),
          lunch: Boolean(meals.lunch),
          dinner: Boolean(meals.dinner),
        },
        earlyCheckIn: Boolean(earlyCheckIn),
        lateCheckOut: Boolean(lateCheckOut),
        airportPickup: Boolean(airportPickup),
        specialRequests: String(specialRequests || '').trim(),
        additionalServices: priceData.additionalServices,
        promoCode: priceData.appliedPromo,
        numberOfNights: priceData.numberOfNights,
        roomTotal: priceData.roomTotal,
        extraBedTotal: priceData.extraBedTotal,
        breakfastTotal: priceData.breakfastTotal,
        lunchTotal: priceData.lunchTotal,
        dinnerTotal: priceData.dinnerTotal,
        mealTotal: priceData.mealTotal,
        serviceTotal: priceData.serviceTotal,
        subtotal: priceData.subtotal,
        discount: priceData.discount,
        taxRate: priceData.taxRate,
        tax: priceData.tax,
        totalPrice: priceData.totalPrice,
        bookingStatus: 'Pending',
        paymentStatus: 'Pending',
        paymentMethod,
      });

      // Record initial Payment entry
      await Payment.create({
        booking: booking._id,
        bookingId: booking.bookingId,
        user: req.user ? req.user._id : null,
        amount: booking.totalPrice,
        method: paymentMethod,
        status: 'Pending',
        notes: 'Initial booking payment record',
      });

      return booking;
    });

    // Fire confirmation email asynchronously (does not fail booking if SMTP isn't configured)
    sendBookingConfirmationEmail(createdBooking).catch((err) => {
      console.error('Email send failed:', err.message);
    });

    res.status(201).json({
      success: true,
      message: 'Congratulations! Your booking request has been submitted successfully.',
      booking: createdBooking,
    });
  } catch (err) {
    next(err);
  }
};

exports.getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({
      $or: [{ user: req.user._id }, { 'customerDetails.email': req.user.email }],
    })
      .populate('room', 'roomName roomNumber category airConditioning images pricePerNight')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (err) {
    next(err);
  }
};

exports.getMyPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find({ user: req.user._id })
      .populate('booking', 'bookingId roomSnapshot checkIn checkOut bookingStatus totalPrice')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: payments.length, payments });
  } catch (err) {
    next(err);
  }
};

exports.getBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const isObjectId = /^[a-f\d]{24}$/i.test(id);
    const booking = await Booking.findOne(isObjectId ? { _id: id } : { bookingId: id }).populate(
      'room',
      'roomName roomNumber category airConditioning images pricePerNight bedType roomSize'
    );

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    // Check authorization if logged in (or allow lookup by exact bookingId receipt)
    if (isObjectId) {
      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Authentication required.' });
      }
      const isOwner =
        (booking.user && String(booking.user) === String(req.user._id)) ||
        booking.customerDetails.email === req.user.email;
      if (!isOwner && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Not authorized to view this booking.' });
      }
    }

    res.json({ success: true, booking });
  } catch (err) {
    next(err);
  }
};

exports.cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const isOwner =
      (booking.user && String(booking.user) === String(req.user._id)) ||
      booking.customerDetails.email === req.user.email;
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this booking.' });
    }

    if (booking.bookingStatus === 'Cancelled') {
      return res.status(400).json({ success: false, message: 'Booking is already cancelled.' });
    }
    if (booking.bookingStatus === 'Completed') {
      return res.status(400).json({ success: false, message: 'Completed bookings cannot be cancelled.' });
    }

    booking.bookingStatus = 'Cancelled';
    booking.cancellationReason = req.body.reason || 'Cancelled by customer';
    if (booking.paymentStatus === 'Paid') {
      booking.paymentStatus = 'Refunded';
      await Payment.updateMany({ booking: booking._id }, { $set: { status: 'Refunded' } });
    }
    await booking.save();

    res.json({
      success: true,
      message: 'Booking cancelled successfully.',
      booking,
    });
  } catch (err) {
    next(err);
  }
};

// Razorpay: Create Order
exports.createRazorpayOrder = async (req, res, next) => {
  try {
    const { bookingId } = req.body;
    const booking = await Booking.findOne(
      /^[a-f\d]{24}$/i.test(bookingId) ? { _id: bookingId } : { bookingId }
    );
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const razorpay = getRazorpayClient();
    if (!razorpay) {
      return res.status(503).json({
        success: false,
        configured: false,
        message:
          'Razorpay keys are not configured yet on the server. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to backend/.env to enable online payments.',
      });
    }

    const order = await razorpay.orders.create({
      amount: Math.round(booking.totalPrice * 100), // paise
      currency: 'INR',
      receipt: booking.bookingId,
      notes: {
        hotel: 'MAHALAKSHMI',
        bookingId: booking.bookingId,
      },
    });

    booking.razorpayOrderId = order.id;
    booking.paymentMethod = 'Razorpay';
    await booking.save();

    await Payment.findOneAndUpdate(
      { booking: booking._id },
      {
        $set: {
          razorpayOrderId: order.id,
          method: 'Razorpay',
          amount: booking.totalPrice,
          status: 'Pending',
        },
      },
      { upsert: true, new: true }
    );

    res.json({
      success: true,
      configured: true,
      keyId: process.env.RAZORPAY_KEY_ID,
      order,
      booking,
    });
  } catch (err) {
    next(err);
  }
};

// Razorpay: Verify Payment Signature
exports.verifyRazorpayPayment = async (req, res, next) => {
  try {
    const { bookingId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Incomplete payment verification data.',
      });
    }

    if (!process.env.RAZORPAY_KEY_SECRET) {
      return res.status(503).json({
        success: false,
        message: 'Payment gateway secret is not configured.',
      });
    }

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      await Booking.findOneAndUpdate(
        { razorpayOrderId: razorpay_order_id },
        { $set: { paymentStatus: 'Failed' } }
      );
      await Payment.findOneAndUpdate(
        { razorpayOrderId: razorpay_order_id },
        { $set: { status: 'Failed' } }
      );
      return res.status(400).json({
        success: false,
        message: 'Payment signature verification failed.',
      });
    }

    const booking = await Booking.findOne(
      bookingId && /^[a-f\d]{24}$/i.test(bookingId)
        ? { _id: bookingId }
        : { razorpayOrderId: razorpay_order_id }
    );
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    booking.paymentStatus = 'Paid';
    booking.bookingStatus = 'Confirmed';
    booking.razorpayPaymentId = razorpay_payment_id;
    booking.razorpaySignature = razorpay_signature;
    booking.transactionId = razorpay_payment_id;
    await booking.save();

    await Payment.findOneAndUpdate(
      { booking: booking._id },
      {
        $set: {
          status: 'Paid',
          razorpayOrderId: razorpay_order_id,
          razorpayPaymentId: razorpay_payment_id,
          razorpaySignature: razorpay_signature,
          transactionId: razorpay_payment_id,
        },
      },
      { upsert: true }
    );

    res.json({
      success: true,
      message: 'Payment verified and booking confirmed!',
      booking,
    });
  } catch (err) {
    next(err);
  }
};

// Razorpay Webhook handler
exports.handleRazorpayWebhook = async (req, res, next) => {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret) {
      return res.status(200).json({ received: true, skipped: 'No webhook secret configured' });
    }

    const signature = req.headers['x-razorpay-signature'];
    const bodyStr = JSON.stringify(req.body);
    const expected = crypto.createHmac('sha256', secret).update(bodyStr).digest('hex');

    if (signature !== expected) {
      return res.status(400).json({ success: false, message: 'Invalid webhook signature.' });
    }

    const event = req.body.event;
    const entity = req.body.payload?.payment?.entity;

    if (event === 'payment.captured' && entity?.order_id) {
      const booking = await Booking.findOneAndUpdate(
        { razorpayOrderId: entity.order_id },
        {
          $set: {
            paymentStatus: 'Paid',
            bookingStatus: 'Confirmed',
            razorpayPaymentId: entity.id,
            transactionId: entity.id,
          },
        },
        { new: true }
      );
      if (booking) {
        await Payment.findOneAndUpdate(
          { booking: booking._id },
          {
            $set: {
              status: 'Paid',
              razorpayPaymentId: entity.id,
              transactionId: entity.id,
            },
          }
        );
      }
    } else if (event === 'payment.failed' && entity?.order_id) {
      await Booking.findOneAndUpdate(
        { razorpayOrderId: entity.order_id },
        { $set: { paymentStatus: 'Failed' } }
      );
      await Payment.findOneAndUpdate(
        { razorpayOrderId: entity.order_id },
        { $set: { status: 'Failed' } }
      );
    }

    res.json({ received: true });
  } catch (err) {
    next(err);
  }
};
