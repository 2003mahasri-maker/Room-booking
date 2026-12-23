const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

router.get('/', reviewController.getApprovedReviews);
router.get('/my-reviews', protect, reviewController.getMyReviews);
router.post('/', protect, reviewController.createReview);

router.get('/admin/all', protect, adminOnly, reviewController.getAllReviewsAdmin);
router.put('/:id/status', protect, adminOnly, reviewController.updateReviewStatus);
router.delete('/:id', protect, adminOnly, reviewController.deleteReview);

module.exports = router;
