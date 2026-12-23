const express = require('express');
const router = express.Router();
const enquiryController = require('../controllers/enquiryController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

router.post('/', enquiryController.createEnquiry);
router.get('/', protect, adminOnly, enquiryController.getEnquiries);
router.put('/:id', protect, adminOnly, enquiryController.updateEnquiry);
router.delete('/:id', protect, adminOnly, enquiryController.deleteEnquiry);

module.exports = router;
