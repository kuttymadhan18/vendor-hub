const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { getProfile, updateProfile } = require('../controllers/vendorController');
router.get('/me', protect, getProfile);
router.put('/me', protect, updateProfile);
module.exports = router;
