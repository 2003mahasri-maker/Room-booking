const Room = require('../models/Room');
const Booking = require('../models/Booking');
const User = require('../models/User');
const Payment = require('../models/Payment');
const Enquiry = require('../models/Enquiry');
const Review = require('../models/Review');

exports.getDashboardStats = async (_req, res, next) => {
  try {
    const today = new Date();
    const startOfToday = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
    const endOfToday = new Date(startOfToday.getTime() + 24 * 60 * 60 * 1000);

    const [
      totalRooms,
      roomsAvailableStatus,
      allRooms,
      totalBookings,
      pendingBookings,
      confirmedBookings,
      cancelledBookings,
      completedBookings,
      totalCustomers,
      pendingReviews,
      newEnquiries,
      occupiedTodayBookings,
      revenueAgg,
      monthlyRevenueAgg,
      recentBookings,
    ] = await Promise.all([
      Room.countDocuments(),
      Room.countDocuments({ status: 'available' }),
      Room.find().select('totalUnits status'),
      Booking.countDocuments(),
      Booking.countDocuments({ bookingStatus: 'Pending' }),
      Booking.countDocuments({ bookingStatus: 'Confirmed' }),
      Booking.countDocuments({ bookingStatus: 'Cancelled' }),
      Booking.countDocuments({ bookingStatus: 'Completed' }),
      User.countDocuments({ role: 'user' }),
      Review.countDocuments({ approvalStatus: 'Pending' }),
      Enquiry.countDocuments({ enquiryStatus: 'New' }),
      Booking.find({
        bookingStatus: { $in: ['Confirmed', 'Pending'] },
        checkIn: { $lt: endOfToday },
        checkOut: { $gt: startOfToday },
      }).select('numberOfRooms'),
      Booking.aggregate([
        { $match: { bookingStatus: { $in: ['Confirmed', 'Completed'] } } },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$totalPrice' },
            paidRevenue: {
              $sum: { $cond: [{ $eq: ['$paymentStatus', 'Paid'] }, '$totalPrice', 0] },
            },
          },
        },
      ]),
      Booking.aggregate([
        { $match: { bookingStatus: { $in: ['Confirmed', 'Completed'] } } },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
            },
            revenue: { $sum: '$totalPrice' },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        { $limit: 12 },
      ]),
      Booking.find()
        .populate('room', 'roomName category roomNumber')
        .sort({ createdAt: -1 })
        .limit(8),
    ]);

    const totalInventoryUnits = allRooms
      .filter((r) => r.status === 'available')
      .reduce((sum, r) => sum + (Number(r.totalUnits) || 1), 0);
    const occupiedRooms = Math.min(
      totalInventoryUnits,
      occupiedTodayBookings.reduce((sum, b) => sum + (Number(b.numberOfRooms) || 1), 0)
    );
    const availableRooms = Math.max(0, totalInventoryUnits - occupiedRooms);

    const revenue = revenueAgg[0]?.totalRevenue || 0;
    const paidRevenue = revenueAgg[0]?.paidRevenue || 0;

    res.json({
      success: true,
      stats: {
        totalRooms,
        totalInventoryUnits,
        roomsAvailableStatus,
        availableRooms,
        occupiedRooms,
        totalBookings,
        pendingBookings,
        confirmedBookings,
        cancelledBookings,
        completedBookings,
        totalCustomers,
        pendingReviews,
        newEnquiries,
        revenue,
        paidRevenue,
      },
      monthlyRevenue: monthlyRevenueAgg,
      recentBookings,
    });
  } catch (err) {
    next(err);
  }
};

exports.getAllBookings = async (req, res, next) => {
  try {
    const { status, paymentStatus, search } = req.query;
    const filter = {};
    if (status && status !== 'All') filter.bookingStatus = status;
    if (paymentStatus && paymentStatus !== 'All') filter.paymentStatus = paymentStatus;

    if (search) {
      const rx = new RegExp(String(search).trim(), 'i');
      filter.$or = [
        { bookingId: rx },
        { 'customerDetails.name': rx },
        { 'customerDetails.email': rx },
        { 'customerDetails.phone': rx },
        { 'roomSnapshot.roomName': rx },
        { 'roomSnapshot.category': rx },
      ];
    }

    const bookings = await Booking.find(filter)
      .populate('room', 'roomName roomNumber category airConditioning')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: bookings.length, bookings });
  } catch (err) {
    next(err);
  }
};

exports.updateBookingStatus = async (req, res, next) => {
  try {
    const { bookingStatus, paymentStatus } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (bookingStatus && ['Pending', 'Confirmed', 'Cancelled', 'Completed'].includes(bookingStatus)) {
      booking.bookingStatus = bookingStatus;
    }
    if (paymentStatus && ['Pending', 'Paid', 'Failed', 'Refunded'].includes(paymentStatus)) {
      booking.paymentStatus = paymentStatus;
      await Payment.updateMany({ booking: booking._id }, { $set: { status: paymentStatus } });
    }

    await booking.save();
    res.json({
      success: true,
      message: 'Booking updated successfully.',
      booking,
    });
  } catch (err) {
    next(err);
  }
};

exports.getAllCustomers = async (_req, res, next) => {
  try {
    const users = await User.find({ role: 'user' }).select('-password').sort({ createdAt: -1 }).lean();
    const bookingsByUser = await Booking.aggregate([
      {
        $group: {
          _id: '$customerDetails.email',
          bookingCount: { $sum: 1 },
          totalSpent: {
            $sum: {
              $cond: [{ $ne: ['$bookingStatus', 'Cancelled'] }, '$totalPrice', 0],
            },
          },
          lastBooking: { $max: '$createdAt' },
        },
      },
    ]);
    const statsMap = new Map(bookingsByUser.map((b) => [b._id, b]));

    const customers = users.map((u) => {
      const s = statsMap.get(u.email) || { bookingCount: 0, totalSpent: 0, lastBooking: null };
      return { ...u, ...s };
    });

    res.json({ success: true, count: customers.length, customers });
  } catch (err) {
    next(err);
  }
};

exports.getRevenueSummary = async (_req, res, next) => {
  try {
    const byCategory = await Booking.aggregate([
      { $match: { bookingStatus: { $in: ['Confirmed', 'Completed'] } } },
      {
        $group: {
          _id: '$roomSnapshot.category',
          bookings: { $sum: 1 },
          revenue: { $sum: '$totalPrice' },
        },
      },
      { $sort: { revenue: -1 } },
    ]);

    const payments = await Payment.find()
      .populate('booking', 'bookingId customerDetails')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ success: true, byCategory, payments });
  } catch (err) {
    next(err);
  }
};
