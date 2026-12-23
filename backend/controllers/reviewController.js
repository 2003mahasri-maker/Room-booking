const Review = require('../models/Review');

exports.getApprovedReviews = async (_req, res, next) => {
  try {
    const reviews = await Review.find({ approvalStatus: 'Approved' })
      .sort({ createdAt: -1 })
      .populate('user', 'name avatar');

    const total = reviews.length;
    const averageRating =
      total > 0 ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / total).toFixed(1)) : 0;

    res.json({
      success: true,
      count: total,
      averageRating,
      reviews,
    });
  } catch (err) {
    next(err);
  }
};

exports.getMyReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, count: reviews.length, reviews });
  } catch (err) {
    next(err);
  }
};

exports.createReview = async (req, res, next) => {
  try {
    const { rating, comment, roomCategory = '' } = req.body;
    if (!rating || !comment || String(comment).trim().length < 5) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a star rating and a meaningful review comment.',
      });
    }

    const review = await Review.create({
      user: req.user._id,
      customerName: req.user.name,
      profileImage: req.user.avatar || '',
      rating: Math.min(5, Math.max(1, Number(rating))),
      comment: String(comment).trim(),
      roomCategory,
      approvalStatus: 'Pending', // Admin approval required before public display
    });

    res.status(201).json({
      success: true,
      message: 'Thank you for your review! It will be published after admin approval.',
      review,
    });
  } catch (err) {
    next(err);
  }
};

exports.getAllReviewsAdmin = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'All') {
      filter.approvalStatus = req.query.status;
    }
    const reviews = await Review.find(filter)
      .sort({ createdAt: -1 })
      .populate('user', 'name email');
    res.json({ success: true, count: reviews.length, reviews });
  } catch (err) {
    next(err);
  }
};

exports.updateReviewStatus = async (req, res, next) => {
  try {
    const { approvalStatus } = req.body;
    if (!['Pending', 'Approved', 'Rejected'].includes(approvalStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid approval status.' });
    }
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { approvalStatus },
      { new: true }
    );
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found.' });
    }
    res.json({
      success: true,
      message: `Review marked as ${approvalStatus}.`,
      review,
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found.' });
    }
    res.json({ success: true, message: 'Review deleted successfully.' });
  } catch (err) {
    next(err);
  }
};
