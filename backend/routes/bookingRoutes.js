const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');

router.post('/calculate-price', bookingController.calculatePrice);
router.post('/check-availability', bookingController.checkAvailability);
router.post('/payment/create-order', bookingController.createRazorpayOrder);
router.post('/payment/verify', bookingController.verifyRazorpayPayment);
router.post('/payment/webhook', bookingController.handleRazorpayWebhook);

router.post('/', optionalAuth, bookingController.createBooking);
router.get('/my-bookings', protect, bookingController.getMyBookings);
router.get('/my-payments', protect, bookingController.getMyPayments);
router.get('/:id', optionalAuth, bookingController.getBookingById);
router.put('/:id/cancel', protect, bookingController.cancelBooking);

module.exports = router;
