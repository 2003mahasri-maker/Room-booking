const express = require('express');
const router = express.Router();
const packageController = require('../controllers/packageController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

router.get('/', packageController.getPackages);
router.get('/:id', packageController.getPackageById);
router.post('/', protect, adminOnly, packageController.createPackage);
router.put('/:id', protect, adminOnly, packageController.updatePackage);
router.delete('/:id', protect, adminOnly, packageController.deletePackage);

module.exports = router;
