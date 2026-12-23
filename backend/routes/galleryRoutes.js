const express = require('express');
const router = express.Router();
const galleryController = require('../controllers/galleryController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/', galleryController.getGallery);
router.post('/', protect, adminOnly, upload.single('media'), galleryController.createGalleryItem);
router.delete('/:id', protect, adminOnly, galleryController.deleteGalleryItem);

module.exports = router;
