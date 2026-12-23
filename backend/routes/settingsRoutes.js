const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settingsController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

router.get('/', settingsController.getSettings);
router.put('/', protect, adminOnly, settingsController.updateSettings);

module.exports = router;
