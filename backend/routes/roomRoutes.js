const express = require('express');
const router = express.Router();
const roomController = require('../controllers/roomController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/categories', roomController.getCategories);
router.get('/', roomController.getRooms);
router.get('/:id/availability', roomController.checkSingleRoomAvailability);
router.get('/:id', roomController.getRoomById);

router.post('/', protect, adminOnly, upload.array('images', 8), roomController.createRoom);
router.put('/:id', protect, adminOnly, upload.array('images', 8), roomController.updateRoom);
router.delete('/:id', protect, adminOnly, roomController.deleteRoom);

module.exports = router;
